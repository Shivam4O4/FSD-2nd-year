export const CATEGORIES = ['Food & Dining','Transport','Groceries','Shopping','Books & Education','Hostel & Rent','Bills & Utilities','Health','Entertainment','Other'];
export const METHODS = ['Cash','UPI','Card','Bank Transfer','Other'];

export const money = (paise) => new Intl.NumberFormat('en-IN', { style:'currency', currency:'INR', maximumFractionDigits:2 }).format(paise / 100);
export const localDate = (now = new Date()) => [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');

export function httpError(status, message) {
  return Object.assign(new Error(message), {status});
}

export function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}

export function validateMonth(value) {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) throw httpError(400,'Month must be YYYY-MM.');
  return value;
}

export function toPaise(value, {allowZero=false} = {}) {
  if (!['string','number'].includes(typeof value) || !/^\d+(\.\d{1,2})?$/.test(String(value))) throw httpError(400,'Enter a valid amount with up to two decimal places.');
  const amount = Math.round(Number(value) * 100);
  if (!Number.isSafeInteger(amount) || amount < (allowZero ? 0 : 1) || amount > 1000000000) throw httpError(400, 'Amount must be within the allowed range (₹0.01–₹1,00,00,000.00 for expenses).');
  return amount;
}

export function expenseFields(body = {}) {
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';
  if (!title || title.length > 80) throw httpError(400,'Enter a title (1–80 characters).');
  if (notes.length > 300) throw httpError(400,'Notes can contain up to 300 characters.');
  if (!CATEGORIES.includes(body.category)) throw httpError(400,'Choose a valid category.');
  if (!METHODS.includes(body.paymentMethod)) throw httpError(400,'Choose a valid payment method.');
  if (!validDate(body.date)) throw httpError(400,'Choose a valid date.');
  return {title, notes, category:body.category, paymentMethod:body.paymentMethod, date:body.date, amountPaise:toPaise(body.amount)};
}

export function summarize(rows) {
  const totalPaise = rows.reduce((sum, row) => sum + row.amountPaise, 0);
  const categories = CATEGORIES.map(category => ({
    category, amountPaise:rows.filter(row=>row.category===category).reduce((sum,row)=>sum+row.amountPaise,0)
  })).filter(x=>x.amountPaise>0).sort((a,b)=>b.amountPaise-a.amountPaise);
  return {totalPaise,count:rows.length,categories};
}
