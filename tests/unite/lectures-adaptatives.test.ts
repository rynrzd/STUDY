import {test}from"node:test";
import assert from"node:assert/strict";
import{lirePages}from"../../src/lib/revision/lectures.ts";
test("pagination : frontière exacte, ordre, erreur et protection sans faux total",async()=>{
 const donnees=Array.from({length:235},(_,i)=>i),appels:number[][]=[];
 const resultat=await lirePages<number>(async(a,b)=>{appels.push([a,b]);return{data:donnees.slice(a,b+1),error:null}});
 assert.deepEqual(resultat,donnees);assert.deepEqual(appels,[[0,99],[100,199],[200,299]]);
 assert.equal(await lirePages<number>(async(a)=>a===100?{data:null,error:{message:"indisponible"}}:{data:donnees.slice(0,100),error:null}),null);
 let pages=0;assert.equal(await lirePages<number>(async()=>{pages++;return{data:Array(100).fill(0),error:null}}),null);assert.equal(pages,100);
});
