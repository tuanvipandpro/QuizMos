import { importPKCS8, SignJWT } from 'jose';
import { ApiError } from '../config.js';

// Immutable grant and revocation documents make retries safe even after slot reuse.
export function createSourceMirror(env, fetchImpl = fetch) {
  const project = env.FIREBASE_PROJECT_ID;
  const root =
    'https://firestore.googleapis.com/v1/projects/' +
    encodeURIComponent(project) +
    '/databases/(default)/documents';
  let token,
    expires = 0;
  async function access() {
    if (token && Date.now() < expires) return token;
    const key = await importPKCS8(env.SOURCE_SIGNING_KEY, 'RS256');
    const assertion = await new SignJWT({ scope: 'https://www.googleapis.com/auth/datastore' })
      .setProtectedHeader({ alg: 'RS256' })
      .setIssuer(env.SOURCE_CLIENT_EMAIL)
      .setAudience('https://oauth2.googleapis.com/token')
      .setIssuedAt()
      .setExpirationTime('5m')
      .sign(key);
    const reply = await fetchImpl('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }),
    });
    if (!reply.ok) throw new ApiError('UNAVAILABLE', 503);
    const json = await reply.json();
    if (typeof json.access_token !== 'string') throw new ApiError('UNAVAILABLE', 503);
    token = json.access_token;
    expires = Date.now() + Math.min(3000, json.expires_in || 300) * 1000;
    return token;
  }
  async function request(path, method = 'GET', data) {
    return fetchImpl(root + '/' + path, {
      method,
      headers: { Authorization: 'Bearer ' + (await access()), 'Content-Type': 'application/json' },
      body: data ? JSON.stringify(data) : undefined,
    });
  }
  async function mark(collection, uid, slot, meta) {
    const id = meta.instanceId + '_v' + meta.contentVersion;
    const response = await request(
      ['users', uid, collection, id].map(encodeURIComponent).join('/'),
      'PATCH',
      { fields: { slot: { stringValue: slot } } }
    );
    if (!response.ok) throw new ApiError('UNAVAILABLE', 503);
  }
  return {
    async mode() {
      const r = await request('quizmosControl/customStorage');
      if (r.status === 404) return 'firestore';
      if (!r.ok) throw new ApiError('UNAVAILABLE', 503);
      return (await r.json()).fields?.authority?.stringValue;
    },
    grant: (...args) => mark('customSourceGrants', ...args),
    revoke: (...args) => mark('customSourceRevocations', ...args),
  };
}
