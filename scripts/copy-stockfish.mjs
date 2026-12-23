import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'node_modules', 'stockfish.js');
const destDir = path.join(root, 'public', 'stockfish');

fs.mkdirSync(destDir, { recursive: true });

for (const file of ['stockfish.wasm.js', 'stockfish.wasm', 'stockfish.js']) {
  fs.copyFileSync(path.join(srcDir, file), path.join(destDir, file));
}

console.log('Copied Stockfish WASM files to public/stockfish/');
