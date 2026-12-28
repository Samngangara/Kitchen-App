import {createServer} from 'node:http';
import {createDB} from './local-db.mjs';
import worker from '../dist/server/index.js';
const db=createDB('pantry.sqlite');
createServer(async(req,res)=>{try{const chunks=[];for await(const chunk of req)chunks.push(chunk);const response=await worker.fetch(new Request('http://127.0.0.1:8080'+req.url,{method:req.method,headers:req.headers,...(chunks.length?{body:Buffer.concat(chunks)}:{})}),{DB:db});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));}catch{res.writeHead(500);res.end('Local request failed');}}).listen(8080,'127.0.0.1',()=>console.log('Open http://127.0.0.1:8080'));
