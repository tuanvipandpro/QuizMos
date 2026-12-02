import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { fingerprint, validateInput } from '../worker/custom-quizzes/records.js';
const fields = [
  'title',
  'questions',
  'instanceId',
  'revision',
  'contentVersion',
  'questionCount',
  'checkpoint',
  'createdAt',
  'updatedAt',
];
const recordOf = (data) => Object.fromEntries(fields.map((k) => [k, data[k]]));
const key = (r) => JSON.stringify([r.owner, r.slot]);
export async function inventory(rows) {
  const slots = new Map(),
    instances = new Set();
  for (const r of rows) {
    validateInput(
      'import',
      { owner: r.owner, record: r.record, operationId: '00000000-0000-4000-8000-000000000052' },
      r.slot
    );
    const instance = JSON.stringify([r.owner, r.record.instanceId]);
    if (slots.has(key(r)) || instances.has(instance)) throw Error('Duplicate slot or instance');
    slots.set(key(r), await fingerprint(r.record));
    instances.add(instance);
  }
  return slots;
}
export async function compareInventory(left, right) {
  const a = await inventory(left),
    b = await inventory(right);
  if (a.size !== b.size || [...a].some(([k, v]) => b.get(k) !== v))
    throw Error('Inventory mismatch; stop cutover');
}
export function decodeField(v) {
  if ('nullValue' in v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('timestampValue' in v) {
    const t = v.timestampValue;
    return {
      seconds: Math.floor(Date.parse(t) / 1000),
      nanoseconds: Number((t.match(/\.(\d+)Z$/)?.[1] || '').padEnd(9, '0')),
    };
  }
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(decodeField);
  if ('mapValue' in v)
    return Object.fromEntries(
      Object.entries(v.mapValue.fields || {}).map(([k, val]) => [k, decodeField(val)])
    );
  throw Error('Unexpected source field type');
}
function encode(v) {
  if (v === null) return { nullValue: null };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  if (typeof v === 'object')
    return {
      mapValue: {
        fields: Object.fromEntries(Object.entries(v).map(([k, val]) => [k, encode(val)])),
      },
    };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
}
function timestamp(v) {
  const ms = typeof v === 'number' ? v : v.seconds * 1000;
  const nano = typeof v === 'number' ? (ms % 1000) * 1e6 : v.nanoseconds;
  return {
    timestampValue: new Date(ms)
      .toISOString()
      .replace(/\.\d{3}Z$/, '.' + String(nano).padStart(9, '0') + 'Z'),
  };
}
export function documentFields(record) {
  const result = encode(record).mapValue.fields;
  for (const k of ['createdAt', 'updatedAt']) result[k] = timestamp(record[k]);
  if (record.checkpoint)
    result.checkpoint.mapValue.fields.savedAt = timestamp(record.checkpoint.savedAt);
  return result;
}
async function json(url, token, method = 'GET', body) {
  if (!token) throw Error('Missing operator credential');
  const response = await fetch(url, {
    method,
    redirect: 'error',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) throw Error('Operator request failed with HTTP ' + response.status);
  const result = await response.text();
  return result ? JSON.parse(result) : null;
}
function clients() {
  const project = process.env.QUIZ_MIGRATION_PROJECT,
    target = new URL(process.env.QUIZ_MIGRATION_API);
  if (
    !/^[a-z][a-z0-9-]+$/.test(project || '') ||
    target.protocol !== 'https:' ||
    target.username ||
    target.password ||
    target.search ||
    target.hash
  )
    throw Error('Invalid migration environment');
  const root =
    'https://firestore.googleapis.com/v1/projects/' + project + '/databases/(default)/documents';
  return {
    firebase: (p, m, b) => json(root + p, process.env.QUIZ_FIRESTORE_ACCESS_TOKEN, m, b),
    api: (p, m, b) =>
      json(target.origin + '/v1/custom-quizzes' + p, process.env.QUIZ_MIGRATION_ID_TOKEN, m, b),
  };
}
async function sourceRows(firebase) {
  const out = [];
  let cursor;
  for (;;) {
    const q = {
      from: [{ collectionId: 'customQuizzes', allDescendants: true }],
      orderBy: [{ field: { fieldPath: '__name__' }, direction: 'ASCENDING' }],
      limit: 50,
    };
    if (cursor) q.startAt = { values: [{ referenceValue: cursor }], before: false };
    const docs = (await firebase(':runQuery', 'POST', { structuredQuery: q }))
      .map((x) => x.document)
      .filter(Boolean);
    for (const doc of docs) {
      const match = doc.name.match(/\/documents\/users\/([^/]+)\/customQuizzes\/(slot-[123])$/);
      if (!match) throw Error('Unexpected custom slot path');
      out.push({
        owner: match[1],
        slot: match[2],
        record: decodeField({ mapValue: { fields: doc.fields } }),
        updateTime: doc.updateTime,
      });
    }
    if (docs.length < 50) break;
    cursor = docs.at(-1).name;
  }
  await inventory(out);
  return out;
}
async function targetRows(api) {
  const rows = [];
  let after = '';
  do {
    const page = await api('?inventory=1&after=' + encodeURIComponent(after));
    for (const row of page.items) {
      const record = await api(
        '/' +
          row.slot +
          '/content?' +
          new URLSearchParams({
            owner: row.owner,
            instance: row.instanceId,
            version: row.contentVersion,
          })
      );
      rows.push({ owner: row.owner, slot: row.slot, record: recordOf(record) });
    }
    after = page.next;
  } while (after);
  await inventory(rows);
  return rows;
}
const saveNew = (file, rows) =>
  fs.writeFile(file, JSON.stringify(rows), { flag: 'wx', mode: 0o600 });
export async function runMigration(args, connect = clients) {
  const [action, file, flag] = args;
  if (!file || !['dry-run', 'backup', 'import', 'verify', 'rollback'].includes(action))
    throw Error('Specify action and private snapshot file');
  if (action === 'dry-run') {
    const rows = JSON.parse(await fs.readFile(file, 'utf8'));
    await inventory(rows);
    console.log('Validated slots:', rows.length);
    return;
  }
  const { firebase, api } = connect();
  const control = await firebase('/quizmosControl/customStorage');
  if (control.fields?.authority?.stringValue !== 'frozen')
    throw Error('Source writes must be frozen');
  const current = await sourceRows(firebase);
  if (action === 'backup') {
    await saveNew(file, current);
    console.log('Backed up slots:', current.length);
    return;
  }
  if (action === 'rollback') {
    if (flag !== '--apply') throw Error('Rollback requires --apply and a new backup path');
    const desired = await targetRows(api);
    await saveNew(file, current);
    const wanted = new Set(desired.map(key)),
      sources = new Map(current.map((r) => [key(r), r]));
    const suffix = '/quizmosControl/customStorage';
    if (!control.name?.endsWith(suffix)) throw Error('Unexpected control document');
    const location = (r) =>
      control.name.slice(0, -suffix.length) + '/users/' + r.owner + '/customQuizzes/' + r.slot;
    for (const r of desired) {
      const old = sources.get(key(r));
      await firebase(':commit', 'POST', {
        writes: [
          {
            update: { name: location(r), fields: documentFields(r.record) },
            currentDocument: old ? { updateTime: old.updateTime } : { exists: false },
          },
        ],
      });
    }
    for (const r of current)
      if (!wanted.has(key(r)))
        await firebase(':commit', 'POST', {
          writes: [{ delete: location(r), currentDocument: { updateTime: r.updateTime } }],
        });
    await compareInventory(
      await sourceRows(firebase),
      desired.map((r) => ({
        ...r,
        record: decodeField({ mapValue: { fields: documentFields(r.record) } }),
      }))
    );
    console.log('Verified restored slots:', desired.length);
    return;
  }
  const rows = JSON.parse(await fs.readFile(file, 'utf8'));
  await compareInventory(rows, current);
  if (action === 'import') {
    if (flag !== '--apply') throw Error('Import requires --apply');
    for (const r of rows) {
      const h = await fingerprint([r.owner, r.slot, r.record]);
      const operationId = [
        h.slice(0, 8),
        h.slice(8, 12),
        h.slice(12, 16),
        h.slice(16, 20),
        h.slice(20, 32),
      ].join('-');
      await api('/' + r.slot + '/import', 'PUT', { owner: r.owner, record: r.record, operationId });
    }
  }
  await compareInventory(rows, await targetRows(api));
  console.log('Verified slots:', rows.length);
}
if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url)
  runMigration(process.argv.slice(2)).catch((e) => {
    console.error(
      'Migration stopped:',
      e.code || (['SyntaxError', 'TypeError'].includes(e.name) ? 'invalid input' : e.message)
    );
    process.exitCode = 1;
  });
