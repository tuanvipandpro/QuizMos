import { CUSTOM_QUIZ_SLOTS, MAX_CUSTOM_QUIZ_BYTES } from '../../src/data/customQuizLimits.js';
import { validateCustomQuestions } from '../../src/utils/customQuizModel.js';
import { fail, fingerprint, nextRecord, validateInput } from './records.js';

const day = 86400000;
export function createQuizStorage(db, bucket, mirror, now = Date.now) {
  const sql = (query, ...args) => db.prepare(query).bind(...args);
  const slotRow = (uid, slot) =>
    sql('SELECT * FROM cq_slots WHERE owner=? AND slot=?', uid, slot).first();
  const operation = (uid, id) =>
    sql('SELECT * FROM cq_ops WHERE owner=? AND id=?', uid, id).first();
  async function content(row) {
    if (!row) fail('MISSING', 404);
    const object = await bucket.get(row.object_key);
    if (!object) fail('UNAVAILABLE', 503);
    const questions = await object.json();
    validateCustomQuestions(questions);
    if ((await fingerprint(questions)) !== JSON.parse(row.meta).contentHash)
      fail('UNAVAILABLE', 503);
    return questions;
  }
  async function finish(op) {
    const uid = op.owner,
      id = op.id,
      slot = op.slot;
    if (op.phase === 'prepared') {
      const previous = JSON.parse(op.previous_meta);
      if (previous && ['replace', 'remove'].includes(op.kind))
        await mirror.revoke(uid, slot, previous);
      // Every statement is conditional on the same operation still owning the slot.
      // Concurrent recovery after another finalizer is consequently a no-op.
      const guard = "SELECT 1 FROM cq_ops WHERE owner=? AND id=? AND phase='prepared'";
      const statements = [];
      if (op.previous_key && op.previous_key !== op.object_key)
        statements.push(
          sql(
            'INSERT OR IGNORE INTO cq_garbage SELECT ?,? WHERE EXISTS (' + guard + ')',
            op.previous_key,
            now() + day,
            uid,
            id
          )
        );
      if (op.kind === 'remove')
        statements.push(
          sql(
            'DELETE FROM cq_slots WHERE owner=? AND slot=? AND EXISTS (' + guard + ')',
            uid,
            slot,
            uid,
            id
          )
        );
      else {
        if (['create', 'import'].includes(op.kind))
          statements.push(
            sql(
              'INSERT INTO cq_instances SELECT ?,? WHERE EXISTS (' + guard + ')',
              uid,
              JSON.parse(op.meta).instanceId,
              uid,
              id
            )
          );
        statements.push(
          sql(
            'INSERT OR REPLACE INTO cq_slots SELECT owner,slot,id,object_key,meta FROM cq_ops WHERE owner=? AND id=? AND phase=?',
            uid,
            id,
            'prepared'
          )
        );
      }
      statements.push(
        sql(
          "UPDATE cq_ops SET phase='committed' WHERE owner=? AND id=? AND phase='prepared'",
          uid,
          id
        )
      );
      await db.batch(statements);
      op = await operation(uid, id);
    }
    if (op.phase === 'committed') {
      if (['create', 'replace', 'import'].includes(op.kind))
        await mirror.grant(uid, slot, JSON.parse(op.meta));
      await sql(
        "UPDATE cq_ops SET phase='done',meta=NULL,previous_meta=NULL WHERE owner=? AND id=? AND phase='committed'",
        uid,
        id
      ).run();
    }
    return { slotId: slot };
  }
  async function resume(op, items) {
    if (op.phase === 'expired') fail('CONFLICT', 409);
    if (op.phase === 'upload') {
      if (!items) fail('BUSY', 409);
      await bucket.put(op.object_key, JSON.stringify(items), {
        httpMetadata: { contentType: 'application/json' },
      });
      await sql(
        "UPDATE cq_ops SET phase='prepared' WHERE owner=? AND id=? AND phase='upload'",
        op.owner,
        op.id
      ).run();
      op = await operation(op.owner, op.id);
      if (op.phase === 'expired') fail('CONFLICT', 409);
    }
    return finish(op);
  }
  async function mutate(uid, kind, slot, body) {
    validateInput(kind, body, slot);
    const id = body.operationId,
      digest = await fingerprint({ kind, slot, body });
    const items = kind === 'import' ? body.record.questions : body.questions;
    for (let attempt = 0; attempt < 4; attempt++) {
      const replay = await operation(uid, id);
      if (replay) {
        if (replay.digest !== digest) fail('CONFLICT', 409);
        return resume(replay, items);
      }
      let target = slot;
      if (kind === 'create') {
        const occupied = (
          await sql(
            "SELECT slot FROM cq_slots WHERE owner=? UNION SELECT slot FROM cq_ops WHERE owner=? AND phase IN ('upload','prepared','committed')",
            uid,
            uid
          ).all()
        ).results;
        target = CUSTOM_QUIZ_SLOTS.find((s) => !occupied.some((row) => row.slot === s));
        if (!target) {
          if (await operation(uid, id)) continue;
          fail('QUOTA', 409);
        }
      }
      const row = await slotRow(uid, target);
      const old = row ? JSON.parse(row.meta) : null;
      if (kind === 'create' || kind === 'import') {
        const instance = kind === 'import' ? body.record.instanceId : body.instanceId;
        if (kind === 'create' && id !== instance) fail('INVALID');
        if (old) {
          if (kind === 'create') continue;
          fail('CONFLICT', 409);
        }
        if (
          await sql(
            'SELECT 1 FROM cq_instances WHERE owner=? AND instance=?',
            uid,
            instance
          ).first()
        )
          fail('CONFLICT', 409);
      } else if (
        !old ||
        old.instanceId !== body.instanceId ||
        (kind === 'checkpoint'
          ? old.contentVersion !== body.contentVersion
          : old.revision !== body.revision)
      )
        fail('CONFLICT', 409);
      const recent = await sql(
        'SELECT count(*) AS n FROM cq_ops WHERE owner=? AND stamp>?',
        uid,
        now() - 60000
      ).first();
      if (recent.n >= 30 && kind !== 'import') fail('RATE', 429);
      const questions = kind === 'checkpoint' ? await content(row) : null;
      const meta = await nextRecord(kind, body, old, questions, now());
      if (meta) {
        const { bytes, formatVersion: _format, contentHash: _hash, ...stored } = meta;
        const envelopeBytes =
          new TextEncoder().encode(JSON.stringify({ ...stored, questions: [] })).length + bytes - 2;
        if (envelopeBytes > MAX_CUSTOM_QUIZ_BYTES) fail('SIZE', 413);
      }
      const key = items
        ? 'quiz/' + (await fingerprint([uid, id]))
        : kind === 'remove'
          ? null
          : row.object_key;
      const guard = row
        ? 'EXISTS(SELECT 1 FROM cq_slots WHERE owner=? AND slot=? AND generation=?)'
        : 'NOT EXISTS(SELECT 1 FROM cq_slots WHERE owner=? AND slot=?)';
      const args = row ? [uid, target, row.generation] : [uid, target];
      const isNew = kind === 'create' || kind === 'import';
      const identityGuard = isNew
        ? ' AND NOT EXISTS(SELECT 1 FROM cq_instances WHERE owner=? AND instance=?)'
        : '';
      if (isNew) args.push(uid, meta.instanceId);
      const result = await sql(
        'INSERT OR IGNORE INTO cq_ops(owner,id,digest,kind,slot,phase,meta,previous_meta,object_key,previous_key,stamp) SELECT ?,?,?,?,?,?,?,?,?,?,? WHERE ' +
          guard +
          identityGuard +
          " AND NOT EXISTS(SELECT 1 FROM cq_ops WHERE owner=? AND slot=? AND phase IN ('upload','prepared','committed')) AND (?='import' OR (SELECT count(*) FROM cq_ops WHERE owner=? AND stamp>?)<30)",
        uid,
        id,
        digest,
        kind,
        target,
        items ? 'upload' : 'prepared',
        JSON.stringify(meta),
        JSON.stringify(old),
        key,
        row?.object_key || null,
        now(),
        ...args,
        uid,
        target,
        kind,
        uid,
        now() - 60000
      ).run();
      if (result.meta.changes) return resume(await operation(uid, id), items);
    }
    fail('BUSY', 409);
  }
  async function reconcile() {
    await sql('DELETE FROM cq_traffic WHERE minute<?', Math.floor((now() - day) / 60000)).run();
    const pending = (
      await sql(
        "SELECT * FROM cq_ops WHERE phase IN ('prepared','committed') ORDER BY stamp LIMIT 2"
      ).all()
    ).results;
    const failures = [];
    for (const op of pending) {
      try {
        await finish(op);
      } catch {
        failures.push(op.id);
      }
    }
    const stale = (
      await sql("SELECT * FROM cq_ops WHERE phase='upload' AND stamp<? LIMIT 2", now() - day).all()
    ).results;
    for (const op of stale)
      await db.batch([
        sql(
          "INSERT OR IGNORE INTO cq_garbage SELECT object_key,? FROM cq_ops WHERE owner=? AND id=? AND phase='upload'",
          now() + day,
          op.owner,
          op.id
        ),
        sql(
          "UPDATE cq_ops SET phase='expired',meta=NULL,previous_meta=NULL WHERE owner=? AND id=? AND phase='upload'",
          op.owner,
          op.id
        ),
      ]);
    const garbage = (
      await sql('SELECT object_key FROM cq_garbage WHERE after_ms<=? LIMIT 2', now()).all()
    ).results;
    for (const row of garbage) {
      const key = row.object_key;
      const used = await sql(
        "SELECT 1 AS used FROM cq_slots WHERE object_key=? UNION SELECT 1 FROM cq_ops WHERE object_key=? AND phase IN ('upload','prepared','committed') LIMIT 1",
        key,
        key
      ).first();
      if (!used) {
        await bucket.delete(key);
        await sql('DELETE FROM cq_garbage WHERE object_key=?', key).run();
      }
    }
    if (failures.length) fail('UNAVAILABLE', 503);
  }
  return {
    async checkTraffic(uid) {
      const minute = Math.floor(now() / 60000);
      const accepted = await sql(
        'INSERT INTO cq_traffic(owner,minute,n) VALUES(?,?,1) ON CONFLICT(owner) DO UPDATE SET minute=excluded.minute,n=CASE WHEN minute=excluded.minute THEN n+1 ELSE 1 END WHERE minute!=excluded.minute OR n<120',
        uid,
        minute
      ).run();
      if (!accepted.meta.changes) fail('RATE', 429);
    },
    mutate,
    reconcile,
    async inventory(after) {
      if (
        await sql(
          "SELECT 1 FROM cq_ops WHERE phase IN ('upload','prepared','committed') LIMIT 1"
        ).first()
      )
        fail('BUSY', 409);
      let cursor = ['', ''];
      if (after) {
        try {
          cursor = JSON.parse(after);
        } catch {
          fail('INVALID');
        }
      }
      if (
        !Array.isArray(cursor) ||
        cursor.length !== 2 ||
        cursor.some((s) => typeof s !== 'string' || s.length > 128)
      )
        fail('INVALID');
      const rows = (
        await sql(
          'SELECT owner,slot,meta FROM cq_slots WHERE (owner,slot)>(?,?) ORDER BY owner,slot LIMIT 50',
          ...cursor
        ).all()
      ).results;
      const items = rows.map((r) => ({ owner: r.owner, slot: r.slot, ...JSON.parse(r.meta) }));
      return {
        items,
        next: items.length === 50 ? JSON.stringify([items.at(-1).owner, items.at(-1).slot]) : null,
      };
    },
    async list(uid) {
      return (
        await sql(
          'SELECT slot,meta,generation FROM cq_slots WHERE owner=? ORDER BY slot',
          uid
        ).all()
      ).results.map((r) => ({
        ...JSON.parse(r.meta),
        slotId: r.slot,
        storageGeneration: r.generation,
      }));
    },
    async read(uid, slot, instance, version) {
      const row = await slotRow(uid, slot);
      if (!row) fail('MISSING', 404);
      const meta = JSON.parse(row.meta);
      if (meta.instanceId !== instance || meta.contentVersion !== version) fail('CONFLICT', 409);
      const questions = await content(row);
      if ((await slotRow(uid, slot))?.generation !== row.generation) fail('CONFLICT', 409);
      return { ...meta, questions, slotId: slot, storageGeneration: row.generation };
    },
  };
}
