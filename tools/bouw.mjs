import {build} from 'esbuild';import fs from 'node:fs';import crypto from 'node:crypto';
await build({entryPoints:['src/app.js'],bundle:true,minify:true,format:'esm',target:'es2022',outfile:'app.js',legalComments:'none',charset:'utf8'});
fs.copyFileSync('node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs','kaart-worker.mjs');
await build({entryPoints:['src/app.css'],bundle:true,minify:true,outfile:'app.css',external:['*.woff2','*.webp']});
const v=crypto.createHash('md5').update(fs.readFileSync('app.js')).update(fs.readFileSync('app.css')).update(fs.readFileSync("src/sw.js")).digest('hex').slice(0,8);
fs.writeFileSync('index.html',fs.readFileSync('index.html','utf8').replace(/app\.css(\?v=\w+)?/,'app.css?v='+v).replace(/app\.js(\?v=\w+)?/,'app.js?v='+v));
fs.writeFileSync('sw.js',fs.readFileSync('src/sw.js','utf8').replaceAll('__V__',v));console.log('gebouwd',v,(fs.statSync('app.js').size/1024|0)+' KB');
