'use strict';
// ZIP entries never reach the file system. Only one verified CAD stream is decoded.
globalThis.ModelImport=(()=>{
 const max=64*1024*1024;
 const bad=()=>{throw Error('ZIP-Datei beschädigt oder nicht unterstützt. STEP einzeln wählen.');};
 const table=Uint32Array.from({length:256},(_,i)=>{
  let v=i;for(let j=0;j<8;j++)v=v&1?(v>>>1)^0xedb88320:v>>>1;return v;
 });
 function check(bytes){
  let crc=-1;for(const b of bytes)crc=(crc>>>8)^table[(crc^b)&255];return (~crc)>>>0;
 }
 async function unzip(buf){
  const dv=new DataView(buf),u16=n=>dv.getUint16(n,true),u32=n=>dv.getUint32(n,true);
  let e=buf.byteLength-22;
  for(;e>=Math.max(0,buf.byteLength-65557);e--)if(u32(e)===0x06054b50&&e+22+u16(e+20)===buf.byteLength)break;
  if(e<Math.max(0,buf.byteLength-65557)||u32(e+4)||u16(e+8)!==u16(e+10)||u16(e+10)>1000)return bad();
  let q=u32(e+16);const candidates=[];
  for(let i=0;i<u16(e+10);i++){
   if(q+46>e||u32(q)!==0x02014b50)return bad();
   const n=u16(q+28),next=q+46+n+u16(q+30)+u16(q+32);
   if(next>e)return bad();
   const path=new TextDecoder().decode(new Uint8Array(buf,q+46,n));
   if(/[.](step|stp|stl)$/i.test(path)&&!/(^|[/\\])(__MACOSX|[.]_)/.test(path))
    candidates.push({name:path.split(/[/\\]/).pop(),offset:u32(q+42),method:u16(q+10),flags:u16(q+8),crc:u32(q+16),size:u32(q+24),length:u32(q+20)});
   q=next;
  }
  const steps=candidates.filter(c=>/[.]st(e)?p$/i.test(c.name)),pick=steps.length?steps:candidates;
  if(pick.length!==1)throw Error('ZIP ohne eindeutiges Modell. Gewünschte STEP- oder STL-Datei direkt öffnen.');
  const {name,offset:o,method,flags,crc,size,length}=pick[0];
  if(o+30>e||u32(o)!==0x04034b50||flags&1||u16(o+8)!==method||![0,8].includes(method)||!size||size>max)return bad();
  const start=o+30+u16(o+26)+u16(o+28);
  if(start+length>u32(e+16))return bad();
  const stream=new Blob([new Uint8Array(buf,start,length)]).stream();
  const reader=(method?stream.pipeThrough(new DecompressionStream('deflate-raw')):stream).getReader();
  const bytes=new Uint8Array(size);
  let used=0;
  while(true){
   const {done,value}=await reader.read();if(done)break;
   if(used+value.length>size){await reader.cancel();return bad();}
   bytes.set(value,used);used+=value.length;
  }
  if(used!==size||check(bytes)!==crc)return bad();
  return {name,buffer:bytes.buffer};
 }
 function step(buffer){
  const body=new Uint8Array(buffer);
  if(!/^\s*ISO-10303-21\s*;/i.test(new TextDecoder().decode(body.subarray(0,1024))))throw Error('Ungültiger STEP-Kopf. ISO 10303-21 erwartet.');
  return new Promise((ok,fail)=>{
   const url=URL.createObjectURL(new Blob([stepSource],{type:'text/javascript'}));
   let worker;
   try{worker=new Worker(url);}finally{URL.revokeObjectURL(url);}
   const timer=setTimeout(()=>end(null,'STEP-Zeitlimit erreicht. Modell vereinfachen.'),180000);
   function end(v,msg){clearTimeout(timer);worker.terminate();if(msg)fail(Error(msg));else ok(v);}
   worker.onmessage=e=>end(e.data.vertices,e.data.error);
   worker.onerror=e=>{e.preventDefault();end(null,'STEP-Import fehlgeschlagen. Aktuellen Browser mit WebAssembly verwenden.');};
   worker.postMessage({body,wasm:stepWasm},[buffer]);
  });
 }
 async function parse(name,buffer){
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength>max||!buffer.byteLength)throw Error('CAD-Datei leer oder über 64 MB.');
  if(/[.]zip$/i.test(name))({name,buffer}=await unzip(buffer));
  if(/[.]stl$/i.test(name))return {name,src:CadMesh.parse(buffer)};
  if(/[.]st(e)?p$/i.test(name))return {name,src:await step(buffer)};
  throw Error('STEP, STP, STL oder ZIP wählen.');
 }
 return {parse,unzip,max};
})();
