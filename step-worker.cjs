// Appended to the pinned occt-import-js bundle inside a dedicated, one-shot worker.
self.onmessage=async({data:{body,wasm}})=>{
 try{
  const packed=Uint8Array.from(atob(wasm),v=>v.charCodeAt(0));
  const binary=await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const api=await occtimportjs({wasmBinary:new Uint8Array(binary),print:()=>{},printErr:()=>{}});
  const result=api.ReadStepFile(body,{linearUnit:'millimeter',linearDeflectionType:'absolute_value',linearDeflection:.14,angularDeflection:.44});
  if(!result.success||!result.meshes?.length)throw Error('Keine darstellbaren STEP-Flächen gefunden.');
  let count=0;
  for(const m of result.meshes)count+=m.index.array.length;
  if(count%3||!count||count>3*350000)throw Error('Baugruppe leer oder zu groß. Höchstens 350.000 Dreiecke.');
  const vertices=new Float32Array(count*3);
  let k=0;
  for(const m of result.meshes){
   const points=m.attributes.position.array;
   for(const idx of m.index.array){
    const j=idx*3;
    vertices[k++]=points[j];vertices[k++]=points[j+1];vertices[k++]=points[j+2];
   }
  }
  self.postMessage({vertices},[vertices.buffer]);
 }catch(e){self.postMessage({error:typeof e?.message==='string'?e.message.slice(0,200):'STEP-Daten konnten nicht gelesen werden.'});}
};
