import test from 'node:test';
import assert from 'node:assert/strict';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';

test('Mongoose models validate and serialize money without timestamps or extra IDs',()=>{
  const expense=new Expense({title:'Test',amountPaise:12550,category:'Food & Dining',date:'2026-12-22',paymentMethod:'UPI'});
  assert.equal(expense.validateSync(),undefined);
  const serialized=expense.toJSON();
  assert.equal(serialized.amount,125.5);
  assert.equal(serialized.id,undefined);
  assert.equal(serialized.createdAt,undefined);
  assert.equal(serialized.updatedAt,undefined);
  assert.equal(Expense.schema.path('receiptUrl'),undefined);
  assert.equal(Expense.schema.path('createdAt'),undefined);
  assert.equal(Expense.schema.path('updatedAt'),undefined);
  expense.amountPaise=12.5;
  assert.ok(expense.validateSync());
  const budget=new Budget({month:'2026-12',amountPaise:600000});
  assert.equal(budget.validateSync(),undefined);
  assert.equal(Budget.schema.path('createdAt'),undefined);
  assert.equal(Budget.schema.path('updatedAt'),undefined);
});
