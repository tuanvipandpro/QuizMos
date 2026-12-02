import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { quizzes } from '../src/data/quizzes.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const digest = (data) => createHash('sha256').update(data).digest('hex');
export function offlineBuild() {
  const module = 'virtual:public-offline-banks';
  return {
    name: 'quizmos-offline',
    enforce: 'post',
    resolveId(id) {
      if (id === module) return '\0' + id;
    },
    load(id) {
      if (id !== '\0' + module) return;
      const catalog = Object.fromEntries(
        quizzes.map((quiz) => {
          const bytes = fs.readFileSync(path.join(publicDir, quiz.file));
          const images = {};
          for (const { imageUrl } of JSON.parse(bytes)) {
            if (!imageUrl?.startsWith('quiz/') || Object.hasOwn(images, imageUrl)) continue;
            const file = path.resolve(publicDir, imageUrl);
            if (!file.startsWith(path.join(publicDir, 'quiz') + path.sep))
              throw Error('Unexpected public image path');
            images[imageUrl] = digest(fs.readFileSync(file));
          }
          const hash = digest(bytes);
          return [quiz.id, { hash, images, version: digest(hash + JSON.stringify(images)) }];
        })
      );
      return 'export default ' + JSON.stringify(catalog);
    },
    generateBundle(_, bundle) {
      const html = bundle['index.html']?.source;
      if (!html) return;
      const assets = Object.keys(bundle).filter(
        (key) => key.startsWith('assets/') && !key.endsWith('.map')
      );
      assets.push(
        'quizmos.svg',
        'manifest.webmanifest',
        'offline-192.png',
        'offline-512.png',
        ...fs
          .readdirSync(path.join(publicDir, 'providers'))
          .filter((f) => /\.(png|ico|svg)$/i.test(f))
          .map((f) => 'providers/' + f)
      );
      const indexHash = digest(html);
      const template = fs.readFileSync(
        new URL(
          process.env.VITE_OFFLINE_DISABLED === 'true'
            ? './retire-offline-worker.template'
            : './offline-worker.template',
          import.meta.url
        ),
        'utf8'
      );
      this.emitFile({
        type: 'asset',
        fileName: 'offline-worker.js',
        source: template
          .replace('__INDEX_HASH__', indexHash)
          .replace('__ASSETS__', JSON.stringify(assets)),
      });
    },
  };
}
