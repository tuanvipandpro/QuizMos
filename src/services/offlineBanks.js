import versions from 'virtual:public-offline-banks';
import { findQuiz } from '../data/quizzes.js';
import { validateQuizQuestions } from '../utils/questionModel.js';

const budget = 128 * 1024 * 1024;
const bankLimit = 48 * 1024 * 1024;
const scope = new URL(import.meta.env.BASE_URL, location.origin);
export const offlineSupported =
  import.meta.env.VITE_OFFLINE_DISABLED !== 'true' &&
  import.meta.env.PROD &&
  window.isSecureContext &&
  'serviceWorker' in navigator &&
  'indexedDB' in window;
let opening;
let registration;
export function registerOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  registration ??= navigator.serviceWorker
    .register(new URL('offline-worker.js', scope))
    .catch((error) => {
      registration = null;
      throw error;
    });
  return registration;
}
function database() {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('quizmos-offline:' + scope.pathname, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('banks');
      request.result.createObjectStore('metadata');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      opening = null;
      reject(request.error);
    };
  });
  return opening;
}
async function read(store, id) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const request = db.transaction(store).objectStore(store).get(id);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
const signalKey = 'quizmos-offline-changed:' + scope.pathname;
function signalChange() {
  window.dispatchEvent(new Event(signalKey));
  try {
    localStorage.setItem(signalKey, crypto.randomUUID());
  } catch {
    /* Same-tab notification still works. */
  }
}
export function observeDownloads(callback) {
  const storage = (event) => {
    if (event.key === signalKey) callback();
  };
  window.addEventListener(signalKey, callback);
  window.addEventListener('storage', storage);
  return () => {
    window.removeEventListener(signalKey, callback);
    window.removeEventListener('storage', storage);
  };
}
export const readOfflineBank = (id) =>
  offlineSupported ? read('banks', id) : Promise.resolve(null);
export const readOfflineMeta = (id) => read('metadata', id);
export const bankVersion = (id) => versions[id];
async function commit(id, expected, data, meta) {
  const db = await database();
  await new Promise((resolve, reject) => {
    const tx = db.transaction(['banks', 'metadata'], 'readwrite');
    const metadata = tx.objectStore('metadata');
    const banks = tx.objectStore('banks');
    const current = metadata.get(id);
    const all = metadata.getAll();
    let failure;
    all.onsuccess = () => {
      if (current.result?.generation !== expected?.generation)
        failure = 'Download changed in another tab. Try again.';
      if (
        meta &&
        all.result.reduce((n, row) => n + row.bytes, 0) -
          (current.result?.bytes || 0) +
          meta.bytes >
          budget
      )
        failure = 'Offline storage is full. Remove a downloaded bank.';
      if (failure) {
        tx.abort();
        return;
      }
      if (data) {
        banks.put(data, id);
        metadata.put(meta, id);
      } else {
        banks.delete(id);
        metadata.delete(id);
      }
    };
    tx.oncomplete = resolve;
    tx.onabort = () => reject(new Error(failure || 'Could not save the offline bank.'));
    tx.onerror = () => reject(tx.error);
  });
  signalChange();
}
export const removeOfflineBank = (id, expected) => commit(id, expected, null, null);
async function fetchBytes(url, limit, signal) {
  const response = await fetch(url, {
    signal,
    credentials: 'omit',
    cache: 'no-store',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
  });
  if (!response.ok || !response.body)
    throw Error('Download failed. Check your connection and retry.');
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      throw Error('This bank exceeds the offline size limit.');
    }
    chunks.push(value);
  }
  return new Blob(chunks, { type: response.headers.get('content-type') || '' });
}
async function blobHash(blob) {
  const digest = await crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}
export async function downloadOfflineBank(id, expected, progress, signal) {
  const quiz = findQuiz(id);
  if (!quiz || id !== quiz.id || !offlineSupported)
    throw Error('Offline downloads are unavailable.');
  await registerOffline();
  await Promise.race([
    navigator.serviceWorker.ready,
    new Promise((_, reject) => {
      AbortSignal.timeout(60000).addEventListener(
        'abort',
        () => reject(Error('Offline setup did not finish. Retry the download.')),
        { once: true }
      );
    }),
  ]);
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(120000)]);
  const json = await fetchBytes(new URL(quiz.file, scope), bankLimit, deadline);
  if ((await blobHash(json)) !== versions[id].hash)
    throw Error('A new version is available. Reopen QuizMos before downloading.');
  const questions = JSON.parse(await json.text());
  validateQuizQuestions(questions, { allowLegacyIncomplete: true });
  const urls = [...new Set(questions.map((q) => q.imageUrl?.trim()).filter(Boolean))];
  const images = new Map();
  let bytes = json.size;
  progress(0, urls.length);
  for (const src of urls) {
    const url = new URL(src, scope);
    if (url.origin !== scope.origin && url.protocol !== 'https:')
      throw Error('Unsupported offline illustration.');
    const blob = await fetchBytes(url, bankLimit - bytes, deadline);
    if (!blob.type.startsWith('image/')) throw Error('Unsupported offline illustration.');
    if (versions[id].images[src] && (await blobHash(blob)) !== versions[id].images[src])
      throw Error('A new version is available. Reopen QuizMos before downloading.');
    const objectUrl = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.src = objectUrl;
      await image.decode();
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
    bytes += blob.size;
    images.set(src, blob);
    progress(images.size, urls.length);
  }
  deadline.throwIfAborted();
  await commit(
    id,
    expected,
    { questions, images },
    { bytes, version: versions[id].version, generation: crypto.randomUUID() }
  );
}
