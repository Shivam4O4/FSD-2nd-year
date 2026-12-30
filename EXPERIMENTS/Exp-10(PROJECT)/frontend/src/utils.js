export const CATEGORIES=['Food & Dining','Transport','Groceries','Shopping','Books & Education','Hostel & Rent','Bills & Utilities','Health','Entertainment','Other'];
export const METHODS=['Cash','UPI','Card','Bank Transfer','Other'];
export const CATEGORY_COLORS=['#54876b','#e8a658','#6b82ae','#b87b9c','#8b76ba','#987653','#79b1b6','#d48271','#a6aa60','#a4a7ad'];
export const today=()=>dateStr(new Date());
export const dateStr=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const monthLabel=month=>new Date(month+'-01T00:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
export const formatDate=date=>new Date(date+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
export const rupee=(value)=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:Number.isInteger(value)?0:2,maximumFractionDigits:2}).format(value);
export const sum=rows=>rows.reduce((acc,row)=>acc+(row.amountPaise??Math.round(row.amount*100)),0)/100;
export function shiftMonth(month,diff){
  const [year,m]=month.split('-').map(Number);
  return dateStr(new Date(year,m-1+diff,1)).slice(0,7);
}
export async function api(path,options={}){
  const {body,...rest}=options;
  const response=await fetch('/api'+path,{...rest,...(body instanceof FormData?{body}:body!==undefined?{body:JSON.stringify(body),headers:{'Content-Type':'application/json'}}:{})});
  const data=await response.json().catch(()=>null);
  if(!response.ok)throw new Error(data?.error||'Could not reach the backend. Is MongoDB and the server running?');
  if(data===null)throw new Error('The server returned an unexpected response.');
  return data;
}
export function downloadCSV(rows,month){
  // Spreadsheet formula protection for free text fields
  const cell=value=>{
    let s=String(value??'');
    if(/^[\s]*[=+@-]/.test(s))s="'"+s;
    return '"'+s.replaceAll('"','""')+'"';
  };
  const csv=[['Date','Title','Category','Payment method','Amount (INR)','Notes'],...rows.map(row=>[row.date,row.title,row.category,row.paymentMethod,row.amount,row.notes])].map(row=>row.map(cell).join(',')).join('\r\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8;'}));
  const a=document.createElement('a');a.href=url;a.download='spendwise-'+month+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
