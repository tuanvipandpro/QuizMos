const blockKinds = new Set(['paragraph', 'prompt', 'heading', 'quote', 'code', 'list']);

// Version the presentation against the complete original stem without duplicating it.
// This is a staleness check. It is independent of study and archive fingerprints.
export function stemPresentationFingerprint(stem) {
  let hash = 2166136261;
  for (let index = 0; index < stem.length; index++)
    hash = Math.imul(hash ^ stem.charCodeAt(index), 16777619);
  return stem.length + ':' + (hash >>> 0).toString(16).padStart(8, '0');
}

function boundary(text, start, allowTightBullet = false) {
  if (typeof start !== 'string' || !start.trim()) return -1;
  const index = text.indexOf(start);
  if (index < 0 || text.indexOf(start, index + 1) >= 0) return -1;
  const previous = text[index - 1];
  const tightBullet = allowTightBullet && /^[•●▪■►◦]/u.test(start) && /[.!?;:]/.test(previous);
  return index === 0 || /\s/.test(previous) || /^\s/.test(start) || tightBullet ? index : -1;
}

function splitList(text, block) {
  if (!Array.isArray(block.items) || block.items.length < 2 || block.items[0] !== block.start)
    return null;
  const starts = block.items.map((item) => boundary(text, item, true));
  if (starts[0] !== 0 || starts.some((start, index) => index > 0 && start <= starts[index - 1]))
    return null;
  return starts.map((start, index) => text.slice(start, starts[index + 1]).trim());
}

export function resolveQuestionPresentation(stem, entry) {
  if (
    !entry ||
    typeof stem !== 'string' ||
    stemPresentationFingerprint(stem) !== entry.fingerprint ||
    !Array.isArray(entry.blocks) ||
    entry.blocks.length < 2 ||
    !entry.blocks.every((block) => blockKinds.has(block?.kind)) ||
    entry.blocks.filter((block) => block.kind === 'prompt').length !== 1
  )
    return null;

  const starts = entry.blocks.map(({ start, kind }) => boundary(stem, start, kind === 'list'));
  if (
    starts[0] < 0 ||
    stem.slice(0, starts[0]).trim() ||
    starts.some((start, index) => index > 0 && start <= starts[index - 1])
  )
    return null;

  const blocks = entry.blocks.map((block, index) => {
    const slice = stem.slice(starts[index], starts[index + 1]);
    const text = block.kind === 'code' ? slice.trimEnd() : slice.trim();
    if (!text.length) return null;
    if (block.kind !== 'list') return { kind: block.kind, text };
    const items = splitList(slice.trimEnd(), block);
    return items && { kind: 'list', items, ordered: block.ordered === true };
  });
  if (blocks.includes(null)) return null;
  if (!entry.context) return { blocks };

  const { title, until } = entry.context;
  const visible = entry.blocks.findIndex((block) => block.start === until);
  const prompt = blocks.findIndex((block) => block.kind === 'prompt');
  if (typeof title !== 'string' || !title.trim() || visible < 1 || visible > prompt) return null;
  return {
    context: { title, blocks: blocks.slice(0, visible) },
    blocks: blocks.slice(visible),
  };
}
