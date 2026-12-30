import express from 'express';
import mongoose from 'mongoose';
import Expense from '../models/Expense.js';
import { expenseFields, validateMonth, httpError } from '../utils/validation.js';

const router=express.Router();
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
function validId(req,_res,next){
  if(!mongoose.isObjectIdOrHexString(req.params.id))return next(httpError(400,'Invalid expense ID.'));
  next();
}

router.get('/', asyncRoute(async(req,res)=>{
  const filter={};
  if(req.query.month){const month=validateMonth(req.query.month);filter.date={$gte:month+'-01',$lte:month+'-31'};}
  const expenses=await Expense.find(filter).sort({date:-1,_id:-1});
  res.json(expenses);
}));

router.get('/:id',validId,asyncRoute(async(req,res)=>{
  const expense=await Expense.findById(req.params.id);
  if(!expense)throw httpError(404,'Expense not found.');
  res.json(expense);
}));

router.post('/',asyncRoute(async(req,res)=>{
  const fields=expenseFields(req.body);
  const created=await Expense.create(fields);
  res.status(201).json(created);
}));

router.put('/:id',validId,asyncRoute(async(req,res)=>{
  const fields=expenseFields(req.body);
  const updated=await Expense.findByIdAndUpdate(req.params.id,fields,{new:true,runValidators:true});
  if(!updated)throw httpError(404,'Expense not found.');
  res.json(updated);
}));

router.delete('/:id',validId,asyncRoute(async(req,res)=>{
  const expense=await Expense.findByIdAndDelete(req.params.id);
  if(!expense)throw httpError(404,'Expense not found.');
  res.json({message:'Expense deleted.'});
}));

export default router;