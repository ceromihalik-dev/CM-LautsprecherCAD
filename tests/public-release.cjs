'use strict';
// Exercise the same public endpoints and binary verification as the previous client.
// Do not install anything on the build worker.
const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const assert=require('node:assert/strict');
const run=async()=>{
 const folder=await fs.mkdtemp(path.join(os.tmpdir(),'cm-live-'));
 try{
  const {version}=require('../desktop/package.json');
  const source=path.join(__dirname,'../desktop');
  for(const name of ['updates.cjs','native.json','language.cjs','channel.json'])await fs.copyFile(path.join(source,name),path.join(folder,name));
  const pkg=JSON.parse(await fs.readFile(path.join(source,'package.json'),'utf8'));
  pkg.version='0.2.0';
  await fs.writeFile(path.join(folder,'package.json'),JSON.stringify(pkg));
  const channel=require(path.join(folder,'channel.json'));channel.repositoryId=null;
  const u=require(path.join(folder,'updates.cjs'));
  let err;
  for(let i=0;i<6;i++)try{
   const target=await u.latest({});
   assert.equal(target?.version,version);
   const fromDisk=path.join(process.argv[2]||'current',target.name);
   await u.verify(fromDisk,target);
   const tmp=await u.download(target,{directory:folder});
   await u.verify(tmp,target);
   console.log('PASS public update',target.version,target.sha256,target.size);return;
  }catch(e){err=e;console.warn('Retry',e.message);await new Promise(r=>setTimeout(r,12000));}
  throw err;
 }finally{await fs.rm(folder,{recursive:true,force:true});}
};
run().catch(e=>{console.error(e);process.exitCode=1;});
