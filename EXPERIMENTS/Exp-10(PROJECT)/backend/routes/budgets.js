import express from 'express';
import Budget from '../models/Budget.js';
import { toPaise, validateMonth } from '../utils/validation.js';

const router=express.Router();
router.get('/:month',async(req,res,next)=>{
  try{
    const month=validateMonth(req.params.month);
    const budget=await Budget.findOne({month});
    res.json({month,amount:budget?budget.amountPaise/100:0});
  }catch(error){next(error);}
});
router.put('/:month',async(req,res,next)=>{
  try{
    const month=validateMonth(req.params.month);
    const amountPaise=toPaise(req.body.amount,{allowZero:true});
    const budget=await Budget.findOneAndUpdate({month},{$set:{amountPaise}},{upsert:true,new:true,runValidators:true,setDefaultsOnInsert:true});
    res.json({month,amount:budget.amountPaise/100});
  }catch(error){next(error);}
});
export default router;
