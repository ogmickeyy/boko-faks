import {validateContracts} from './contracts.js';
export const euro = value => new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR',maximumFractionDigits:0}).format(value);
export const compact = value => '€'+(value/1e6).toFixed(1)+'M';
export const riskLabel = score => score >= 65 ? 'High risk' : score >= 35 ? 'Moderate risk' : 'Low risk';
export const entityTypes=['Joint-stock company','Private company','Limited liability company','Public enterprise'];
export function applyHighRiskExample(records){
 const supplier=records.find(s=>s.name==='Dell Technologies');
 if(supplier&&!supplier.highRiskExampleV1){Object.assign(supplier,{revenue:100000000,netProfit:-20000000,expenses:120000000,liabilities:150000000,debt:90000000,employees:1250,creditScore:20,entityType:'Private company',status:supplier.generatedAt?'Outdated':supplier.status,highRiskExampleV1:true});}
 return records;
}
export function creditRating(score){return score>=85?'AAA':score>=70?'AA':score>=55?'A':score>=40?'BBB':score>=25?'BB':'B';}
export function creditStanding(score){return score>=70?'Strong':score>=40?'Fair':'Weak';}
export function ensureFinancials(records,random=Math.random){
 const rnd=(a,b)=>Math.floor(a+random()*(b-a+1));
 records.forEach(s=>{
  if(s.revenue===undefined){s.revenue=rnd(100,900)*1000000;s.expenses=Math.round(s.revenue*rnd(65,115)/100);s.netProfit=s.revenue-s.expenses;s.liabilities=Math.round(s.revenue*rnd(15,120)/100);s.debt=Math.round(s.liabilities*rnd(20,85)/100);s.employees=rnd(200,18000);s.creditScore=rnd(15,95);s.entityType=entityTypes[rnd(0,entityTypes.length-1)];}
 });return records;
}
// Deliberately fictional university-project model. Employee count and legal form
// are descriptive, not risk factors. Debt is a subset of total liabilities.
export function financialRisk(s){
 const clamp=v=>Math.max(0,Math.min(1,v));
 const ratio=value=>s.revenue>0?value/s.revenue:value>0?Infinity:0;
 const margin=s.revenue>0?s.netProfit/s.revenue:s.netProfit<0?-Infinity:0;
 const profitabilityPoints=clamp((0.15-margin)/0.30)*25;
 const expensePoints=clamp((ratio(s.expenses)-0.70)/0.40)*20;
 const liabilitiesPoints=clamp(ratio(s.liabilities)/1.20)*25;
 const debtPoints=clamp(ratio(s.debt)/0.80)*20;
 const creditPoints=(1-s.creditScore/100)*10;
 return {score:Math.round(profitabilityPoints+expensePoints+liabilitiesPoints+debtPoints+creditPoints),margin,expenseRatio:ratio(s.expenses),liabilitiesRatio:ratio(s.liabilities),debtRatio:ratio(s.debt),profitabilityPoints,expensePoints,liabilitiesPoints,debtPoints,creditPoints};
}
export function recalculateRisks(suppliers){ensureFinancials(suppliers);suppliers.forEach(s=>{s.risk=financialRisk(s).score;});return suppliers;}
export function seedSuppliers(random = Math.random) {
  const names = ['Nokia Solutions & Networks','Ericsson AB','Huawei Technologies','IBM Global Services','Dell Technologies','Cisco Systems','Microsoft','SAP SE','Oracle Corporation','Siemens','Accenture','Amazon Web Services'];
  const categories = ['Network equipment','Network equipment','Network equipment','Professional services','IT hardware','Network equipment','Software & cloud','Software & cloud','Software & cloud','Infrastructure','Professional services','Software & cloud'];
  const rnd=(a,b)=>Math.floor(a+random()*(b-a+1));
  return recalculateRisks(ensureFinancials(names.map((name,i)=>({id:'supplier-'+i,name,category:categories[i],region:['EMEA','EMEA','APAC','Global','Americas','Global','Global','EMEA','Americas','EMEA','Global','Global'][i],spend:rnd(40,240)*100000,contractValue:rnd(250,600)*100000,savingsRate:rnd(4,16),delivery:rnd(82,99),quality:rnd(85,99),service:rnd(78,98),endDate:`${2026+Math.floor(i/4)}-${String(10+i%3).padStart(2,'0')}-28`,status:i<2?'Current':i===2?'Outdated':'Not generated',generatedAt:i<3?'2026-10-01T09:30:00.000Z':null,notes:'',months:Array.from({length:12},()=>rnd(65,135))})),random));
}
export function totals(suppliers,period='year') {
 const factor = period==='quarter'?0.25:period==='month'?1/12:1;
 return {spend:suppliers.reduce((n,s)=>n+s.spend*factor,0),savings:suppliers.reduce((n,s)=>n+s.spend*s.savingsRate/100*factor,0),high:suppliers.filter(s=>s.risk>=65).length,count:suppliers.length};
}
export function validateSupplier(s) {
 if(s.contracts!==undefined)validateContracts(s.contracts);
 if(!s.name?.trim()) throw new Error('Supplier name is required.');
 for(const key of ['spend','contractValue']) if(!Number.isFinite(s[key])||s[key]<0) throw new Error('Spend and contract value must be positive numbers or zero.');
 for(const key of ['delivery','quality','service','savingsRate']) if(!Number.isFinite(s[key])||s[key]<0||s[key]>100) throw new Error('Scores and percentages must be between 0 and 100.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s.endDate)||Number.isNaN(Date.parse(s.endDate))) throw new Error('A valid contract end date is required.');
 if(s.revenue!==undefined){
 for(const key of ['revenue','expenses','liabilities','debt'])if(!Number.isFinite(s[key])||s[key]<0)throw new Error('Financial amounts must be zero or positive.');
 if(!Number.isFinite(s.netProfit))throw new Error('Net profit must be a valid number.');
 if(!Number.isInteger(s.employees)||s.employees<0)throw new Error('Employees must be a non-negative whole number.');
 if(!Number.isFinite(s.creditScore)||s.creditScore<0||s.creditScore>100)throw new Error('Credit score must be between 0 and 100.');
 if(s.debt>s.liabilities)throw new Error('Debt cannot exceed total liabilities.');
 if(!entityTypes.includes(s.entityType))throw new Error('Select a valid entity type.');
 }
 return s;
}
