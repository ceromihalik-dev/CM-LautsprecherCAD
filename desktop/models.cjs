'use strict';
// Only a bundled article ID may cross IPC. No project URL, redirect or session cookies.
const {createHash}=require('node:crypto');
const registry=require('./model-index.json');
const limit=64*1024*1024;
const inflight=new Map();
async function request(id,download=fetch){
 const spec=registry.find(q=>q.id===id);
 if(!spec)throw Error('Unbekannte Modellnummer.');
 const uri=new URL(spec.url);
 if(!['https://www.neutrik.com','https://purifi-audio.com','https://sbacoustics.com'].includes(uri.origin)||uri.username||uri.password)
  throw Error('Unbekannte Modellquelle.');
 const response=await download(uri.href,{signal:AbortSignal.timeout(90000),redirect:'error',credentials:'omit'});
 if(!response.ok||!response.body)throw Error('Hersteller zurzeit nicht verfügbar (HTTP '+response.status+').');
 if(+response.headers.get('content-length')>limit)throw Error('Download über 64 MB.');
 const parts=[],hash=createHash('sha256');let n=0;
 for await(const b of response.body){
  n+=b.length;if(n>limit)throw Error('Download über 64 MB.');
  hash.update(b);parts.push(b);
 }
 if(!n||hash.digest('hex')!==spec.sha256)throw Error('Herstellerdatei hat sich geändert. Quelle prüfen und bei Bedarf manuell importieren.');
 return new Uint8Array(Buffer.concat(parts,n));
}
function load(id){
 if(typeof id!=='string'||id.length>120)return Promise.reject(Error('Modellnummer prüfen.'));
 if(!inflight.has(id))inflight.set(id,request(id).finally(()=>inflight.delete(id)));
 return inflight.get(id);
}
module.exports={request,load};
