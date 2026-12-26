import {defineConfig} from 'vite';
import {resolve} from 'node:path';
export default defineConfig({base:process.env.GITHUB_PAGES==='true'?'/ghost-knock/':'/',build:{rollupOptions:{input:{main:resolve('index.html'),benchmark:resolve('character-benchmark.html'),atlas:resolve('atlas-preview.html')}}}});
