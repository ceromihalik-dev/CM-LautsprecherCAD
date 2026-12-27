'use strict';
require('./fitting-snap.js');
const assert=require('node:assert/strict');
const S=FittingSnap;
for(const [a,b] of Object.entries(S.pair)){
 const face={id:b,w:301.5,h:623.3},part={face:a,x:125.7,y:288.4,label:'Griffschale'};
 const target=S.project(part,face);
 assert.equal(target.x,['top','bottom'].includes(a)?125.7:175.8);assert.equal(target.y,part.y);
 assert.deepEqual(S.project({...target,face:b},{...face,id:a}),{x:125.7,y:288.4});
 const near={x:target.x+2,y:target.y-3};
 assert.deepEqual(S.find(near,face,[part],-1,'all',5).q,target);
 for(const mode of ['off','center'])assert.deepEqual(S.find(near,face,[part],-1,mode,5).q,near);
 assert.deepEqual(S.find(near,face,[part],-1,'opposite',1).q,near);
 assert.deepEqual(S.find({x:152,y:312},face,[part],-1,'center',5).q,{x:150.75,y:311.65});
 const parts=[part,{...part,x:81,face:b}];
 assert.deepEqual(S.find({x:84,y:145},face,parts,-1,'all',5).q,{x:81,y:145});
 assert.deepEqual(S.find({x:84,y:145},face,parts,1,'all',5).q,{x:84,y:145});
}
console.log('PASS Fang, 6 Flächen, Gegenstücke, exakte Dezimalmitten, Flucht und freie Eingabe.');
