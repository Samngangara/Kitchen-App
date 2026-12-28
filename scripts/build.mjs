import {readFileSync,writeFileSync,mkdirSync,rmSync} from 'node:fs';
const entries=[['index.html','text/html; charset=utf-8'],['style.css','text/css; charset=utf-8'],['app.js','text/javascript; charset=utf-8'],['ingredients.webp','image/webp']];
const assets={};for(const [name,type] of entries){const b=readFileSync('web/'+name);assets['/'+name]={type,body:name.endsWith('.webp')?b.toString('base64'):b.toString('utf8'),base64:name.endsWith('.webp')};}
rmSync('dist',{recursive:true,force:true});mkdirSync('dist/server',{recursive:true});mkdirSync('dist/.openai',{recursive:true});
const src=readFileSync('worker/index.js','utf8').replace("import { assets } from './assets.js';",'const assets = '+JSON.stringify(assets)+';');
writeFileSync('dist/server/index.js',src);writeFileSync('dist/.openai/hosting.json',readFileSync('.openai/hosting.json'));
