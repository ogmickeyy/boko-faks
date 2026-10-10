import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ensureContracts,signedContracts,contractSummary,validateContracts,filterContracts} from '../src/contracts.js';
test('fictional contract records persist and totals reconcile',()=>{const records=[{id:'supplier-1',name:'Nokia'}];ensureContracts(records,()=>0.5);const original=JSON.stringify(records);ensureContracts(records,()=>0);assert.equal(JSON.stringify(records),original);const list=signedContracts(records);assert.ok(list.length>3);assert.ok(list.some(c=>c.signedDate.startsWith('2023')));assert.equal(contractSummary(list).value,list.reduce((n,c)=>n+c.value,0));validateContracts(records[0].contracts);});
test('three-year window excludes earlier and future signing dates',()=>{const s=[{name:'Test',contracts:['2023-10-09','2023-10-10','2026-10-10','2026-10-11'].map(signedDate=>({signedDate}))}];assert.deepEqual(signedContracts(s).map(c=>c.signedDate),['2026-10-10','2023-10-10']);});

test('supplier search combines with year filters',()=>{const list=[{supplierName:'Cisco Systems',reference:'CT-1',signedDate:'2023-11-01',type:'Equipment supply'},{supplierName:'Nokia',reference:'CT-2',signedDate:'2024-01-01',type:'Equipment supply'}];assert.equal(filterContracts(list,'all','all','cIsCo').length,1);assert.equal(filterContracts(list,'2024','all','Cisco').length,0);});
