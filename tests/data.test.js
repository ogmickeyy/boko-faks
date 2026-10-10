import {test} from 'node:test';
import assert from 'node:assert/strict';
import {seedSuppliers,totals,validateSupplier,riskLabel} from '../src/data.js';
test('aggregate figures reconcile with suppliers and selected period',()=>{const s=seedSuppliers(()=>0.5); const t=totals(s);assert.equal(t.spend,s.reduce((n,x)=>n+x.spend,0));assert.equal(totals(s,'quarter').spend,t.spend/4);assert.equal(t.high,2);assert.ok(t.savings>0&&t.savings<t.spend);});
test('records reject invalid financial values and risk scores',()=>{const s=seedSuppliers(()=>0.5)[0];assert.throws(()=>validateSupplier({...s,spend:-1}));assert.throws(()=>validateSupplier({...s,risk:101}));assert.throws(()=>validateSupplier({...s,name:''}));assert.equal(validateSupplier(s),s);});
test('risk thresholds match dashboard labels',()=>{assert.equal(riskLabel(34),'Low risk');assert.equal(riskLabel(35),'Moderate risk');assert.equal(riskLabel(65),'High risk');});
