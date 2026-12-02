CREATE TABLE cq_traffic(owner TEXT PRIMARY KEY, minute INTEGER NOT NULL, n INTEGER NOT NULL);
CREATE INDEX cq_traffic_age ON cq_traffic(minute);
CREATE TABLE cq_slots (
  owner TEXT NOT NULL, slot TEXT NOT NULL CHECK(slot IN ('slot-1','slot-2','slot-3')),
  generation TEXT NOT NULL, object_key TEXT NOT NULL UNIQUE, meta TEXT NOT NULL,
  PRIMARY KEY(owner,slot)
);
CREATE TABLE cq_ops (
  owner TEXT NOT NULL, id TEXT NOT NULL, digest TEXT NOT NULL, kind TEXT NOT NULL, slot TEXT NOT NULL,
  phase TEXT NOT NULL CHECK(phase IN ('upload','prepared','committed','done','expired')),
  meta TEXT, previous_meta TEXT, object_key TEXT, previous_key TEXT, stamp INTEGER NOT NULL,
  PRIMARY KEY(owner,id)
);
CREATE UNIQUE INDEX cq_slot_lock ON cq_ops(owner,slot) WHERE phase IN ('upload','prepared','committed');
CREATE UNIQUE INDEX cq_new_instance ON cq_ops(owner,json_extract(meta,'$.instanceId')) WHERE kind IN ('create','import') AND phase IN ('upload','prepared','committed');
CREATE INDEX cq_live_object ON cq_ops(object_key) WHERE phase IN ('upload','prepared','committed');
CREATE INDEX cq_reconcile ON cq_ops(phase,stamp);
CREATE INDEX cq_rate ON cq_ops(owner,stamp);
CREATE TABLE cq_instances (owner TEXT NOT NULL, instance TEXT NOT NULL, PRIMARY KEY(owner,instance));
CREATE TABLE cq_garbage (object_key TEXT PRIMARY KEY, after_ms INTEGER NOT NULL);
