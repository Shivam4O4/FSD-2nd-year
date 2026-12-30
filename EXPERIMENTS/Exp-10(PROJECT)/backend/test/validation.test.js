import test from 'node:test';
import assert from 'node:assert/strict';
import { validDate, toPaise, validateMonth, expenseFields, summarize } from '../utils/validation.js';

test('valid calendar dates and months',()=>{
  assert.equal(validDate('2024-02-29'),true);
  assert.equal(validDate('2025-02-29'),false);
  assert.equal(validDate('2026-12-32'),false);
  assert.equal(validateMonth('2026-12'),'2026-12');
  assert.throws(()=>validateMonth('2026-13'));
});
test('decimal rupees converted to integer paise',()=>{
  assert.equal(toPaise('99.99'),9999);
  assert.equal(toPaise(0,{allowZero:true}),0);
  for(const invalid of [0,-1,'12.345','',null,'NaN','1e5'])assert.throws(()=>toPaise(invalid));
});
test('expense validation and category totals',()=>{
  const base={title:' Lunch ',amount:'25.50',category:'Food & Dining',date:'2026-12-22',paymentMethod:'UPI'};
  const row=expenseFields(base);
  assert.equal(row.title,'Lunch');
  assert.equal(row.amountPaise,2550);
  assert.equal(summarize([row,row]).totalPaise,5100);
  assert.equal(summarize([row,row]).categories[0].amountPaise,5100);
  assert.throws(()=>expenseFields({...base,category:'invalid'}));
});
