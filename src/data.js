export const euro = value => new Intl.NumberFormat('en-IE', {style:'currency',currency:'EUR',maximumFractionDigits:0}).format(value);
export const compact = value => '€'+(value/1e6).toFixed(1)+'M';
export const riskLabel = score => score >= 65 ? 'High risk' : score >= 35 ? 'Moderate risk' : 'Low risk';
// Fictional classroom model: financial exposure, not real-world supplier credit risk.
export function financialRisk(s, suppliers) {
 const total=suppliers.reduce((sum,item)=>sum+item.spend,0);
 const share=total>0?s.spend/total:0;
 const exposure=s.spend>0?s.contractValue/s.spend:s.contractValue>0?Infinity:0;
 const concentrationPoints=Math.min(share/0.25,1)*60;
 const contractPoints=Math.min(exposure/3,1)*40;
 return {score:Math.round(concentrationPoints+contractPoints),share,exposure,concentrationPoints,contractPoints};
}
export function recalculateRisks(suppliers){suppliers.forEach(s=>{s.risk=financialRisk(s,suppliers).score;});return suppliers;}
export function seedSuppliers(random = Math.random) {
  const names = ['Nokia Solutions & Networks','Ericsson AB','Huawei Technologies','IBM Global Services','Dell Technologies','Cisco Systems','Microsoft','SAP SE','Oracle Corporation','Siemens','Accenture','Amazon Web Services'];
  const categories = ['Network equipment','Network equipment','Network equipment','Professional services','IT hardware','Network equipment','Software & cloud','Software & cloud','Software & cloud','Infrastructure','Professional services','Software & cloud'];
  const rnd=(a,b)=>Math.floor(a+random()*(b-a+1));
  return recalculateRisks(names.map((name,i)=>({id:'supplier-'+i,name,category:categories[i],region:['EMEA','EMEA','APAC','Global','Americas','Global','Global','EMEA','Americas','EMEA','Global','Global'][i],spend:rnd(40,240)*100000,contractValue:rnd(250,600)*100000,savingsRate:rnd(4,16),delivery:rnd(82,99),quality:rnd(85,99),service:rnd(78,98),endDate:`${2026+Math.floor(i/4)}-${String(10+i%3).padStart(2,'0')}-28`,status:i<2?'Current':i===2?'Outdated':'Not generated',generatedAt:i<3?'2026-10-01T09:30:00.000Z':null,notes:'',months:Array.from({length:12},()=>rnd(65,135))})));
}
export function totals(suppliers,period='year') {
 const factor = period==='quarter'?0.25:period==='month'?1/12:1;
 return {spend:suppliers.reduce((n,s)=>n+s.spend*factor,0),savings:suppliers.reduce((n,s)=>n+s.spend*s.savingsRate/100*factor,0),high:suppliers.filter(s=>s.risk>=65).length,count:suppliers.length};
}
export function validateSupplier(s) {
 if(!s.name?.trim()) throw new Error('Supplier name is required.');
 for(const key of ['spend','contractValue']) if(!Number.isFinite(s[key])||s[key]<0) throw new Error('Spend and contract value must be positive numbers or zero.');
 for(const key of ['delivery','quality','service','savingsRate']) if(!Number.isFinite(s[key])||s[key]<0||s[key]>100) throw new Error('Scores and percentages must be between 0 and 100.');
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s.endDate)||Number.isNaN(Date.parse(s.endDate))) throw new Error('A valid contract end date is required.');
 return s;
}
