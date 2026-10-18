import test from 'node:test';
import assert from 'node:assert/strict';
import {seedLogistics,metrics,forecast,delayRisk,validateLogistics,days} from '../src/logistics.js';
const now='2026-10-19';
const sample=()=>seedLogistics([{id:'s1'},{id:'s2'},{id:'s3'}],now);
test('received order metrics distinguish on-time, late, partial and budget',()=>{
 const base={supplierId:'s1',materialId:'m',quantity:100,planned:100,due:'2026-10-10',status:'received'};
 const rows=[{...base,received:100,actual:120,arrived:'2026-10-10'},{...base,received:50,actual:100,arrived:'2026-10-14'},{...base,status:'ordered',due:'2026-10-18'}];
 const k=metrics(rows,now);assert.equal(k.onTime,50);assert.equal(k.delay,2);assert.equal(k.fulfilled,50);assert.equal(k.variance,10);assert.equal(k.overdue,1);
 assert.equal(metrics([],now).onTime,null);assert.equal(metrics([],now).variance,null);
});
test('forecast excludes received, overdue and beyond-horizon stock',()=>{
 const m={id:'m',stock:450,min:100,lead:20,usage:[900,900,900]};
 const shipments=[{materialId:'m',status:'ordered',due:'2026-10-20',quantity:200},{materialId:'m',status:'transit',due:'2026-10-18',quantity:1000},{materialId:'m',status:'received',due:now,quantity:1000},{materialId:'m',status:'ordered',due:'2026-12-01',quantity:1000}];
 const f=forecast(m,shipments,now);assert.equal(f.coverage,15);assert.equal(f.demand,900);assert.equal(f.incoming,200);assert.equal(f.reorder,350);assert.equal(f.critical,true);
 assert.equal(forecast({...m,usage:[0,0,0]},[],now).coverage,null);
});
test('risk uses only same-supplier completed deliveries and flags overdue',()=>{
 const s=sample(),pending=s.shipments.find(x=>x.status!=='received');const r=delayRisk(pending,s.shipments,now);assert.equal(r.n,4);assert.equal(r.score,25);assert.equal(delayRisk({supplierId:'new',due:now,status:'ordered'},s.shipments,now).score,null);
 assert.equal(delayRisk({...pending,due:'2026-10-18'},s.shipments,now).overdue,true);
});
test('backup validation rejects invalid dates, references, quantities and duplicate identifiers',()=>{
 assert.equal(validateLogistics(sample()).materials.length,3);
 for(const change of [s=>s.shipments[0].due='2026-02-30',s=>s.materials[0].stock=-1,s=>s.shipments[0].materialId='missing',s=>s.shipments[0].received=1e9,s=>s.shipments[0].arrived='',s=>s.materials.push(s.materials[0])]){const s=sample();change(s);assert.throws(()=>validateLogistics(s));}
 assert.equal(days('2026-10-26','2026-10-24'),2);
});
