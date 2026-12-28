import { assets } from './assets.js';
const seeds=[
 ['rice','Rice',3,'bags',1,'rice'],['pasta','Pasta',4,'boxes',2,'pasta'],
 ['oil','Olive oil',1,'bottles',1,'oil'],['beans','Black beans',0,'cans',2,'beans'],
 ['flour','Flour',2,'bags',1,'flour'],['tomatoes','Tomatoes',3,'cans',1,'tomatoes']
];
const units=['items','bags','boxes','bottles','cans','jars','packs','lb'],photos=['rice','pasta','oil','beans','flour','tomatoes','generic'];
const headers={'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers});
async function hash(token){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),b=>b.toString(16).padStart(2,'0')).join('');}
function valid(x){return x&&typeof x.name==='string'&&x.name.trim().length>0&&x.name.trim().length<=60&&Number.isInteger(x.quantity)&&x.quantity>=0&&x.quantity<=99999&&Number.isInteger(x.threshold)&&x.threshold>=0&&x.threshold<=99999&&units.includes(x.unit)&&photos.includes(x.photo);}
async function insert(db,pantry,item){return db.prepare('INSERT INTO items (pantry_id,id,name,quantity,unit,threshold,photo) VALUES (?,?,?,?,?,?,?)').bind(pantry,item.id,item.name.trim(),item.quantity,item.unit,item.threshold,item.photo);}
async function list(db,id){return (await db.prepare('SELECT id,name,quantity,unit,threshold,photo FROM items WHERE pantry_id=? ORDER BY created_at,id').bind(id).all()).results;}
async function api(request,env,path){
 const db=env.DB;
 if(!db)return json({error:'Database unavailable.'},503);
 const method=request.method;
 if(method==='POST'&&path==='/api/pantry'){
   const token=crypto.randomUUID()+crypto.randomUUID(), id=await hash(token);
   const records=[db.prepare('INSERT INTO pantries (id) VALUES (?)').bind(id)];
   for(const [itemId,name,quantity,unit,threshold,photo] of seeds)records.push(await insert(db,id,{id:itemId,name,quantity,unit,threshold,photo}));
   await db.batch(records);
   return json({token,items:await list(db,id)},201);
 }
 const token=request.headers.get('authorization')?.replace(/^Bearer /,'')??'';
 if(!/^[0-9a-f-]{72}$/.test(token))return json({error:'Pantry session required.'},401);
 const id=await hash(token);
 if(!await db.prepare('SELECT id FROM pantries WHERE id=?').bind(id).first())return json({error:'Pantry session not found.'},401);
 if(method==='GET'&&path==='/api/items')return json({items:await list(db,id)});
 if(method==='POST'&&path==='/api/items'){
   if(Number((await db.prepare('SELECT count(*) AS n FROM items WHERE pantry_id=?').bind(id).first()).n)>=100)return json({error:'Maximum 100 items.'},400);
   const item=await request.json().catch(()=>null);
   if(!valid(item))return json({error:'Invalid item fields.'},400);
   if(await db.prepare('SELECT id FROM items WHERE pantry_id=? AND name=? COLLATE NOCASE').bind(id,item.name.trim()).first())return json({error:'An item with this name exists.'},409);
   const record={...item,id:crypto.randomUUID()};
   await (await insert(db,id,record)).run();
   return json({items:await list(db,id)},201);
 }
 const match=path.match(/^\/api\/items\/([a-z0-9-]+)$/);
 if(match&&method==='PUT'){
   const item=await request.json().catch(()=>null);if(!valid(item))return json({error:'Invalid item fields.'},400);
   if(await db.prepare('SELECT id FROM items WHERE pantry_id=? AND name=? COLLATE NOCASE AND id<>?').bind(id,item.name.trim(),match[1]).first())return json({error:'An item with this name exists.'},409);
   const result=await db.prepare('UPDATE items SET name=?,quantity=?,unit=?,threshold=?,photo=? WHERE pantry_id=? AND id=?').bind(item.name.trim(),item.quantity,item.unit,item.threshold,item.photo,id,match[1]).run();
   if(!result.meta.changes)return json({error:'Item not found.'},404);
   return json({items:await list(db,id)});
 }
 return json({error:'Endpoint not found.'},404);
}
export default {async fetch(request,env){
 const path=new URL(request.url).pathname;
 if(path.startsWith('/api/')){try{return await api(request,env,path);}catch{return json({error:'Database request failed. Please retry.'},503);}}
 const asset=assets[path==='/'?'/index.html':path];if(!asset)return new Response('Not found',{status:404});
 return new Response(asset.base64?Uint8Array.from(atob(asset.body),c=>c.charCodeAt(0)):asset.body,{headers:{'content-type':asset.type,'x-content-type-options':'nosniff','cache-control':'no-cache'}});
}};
