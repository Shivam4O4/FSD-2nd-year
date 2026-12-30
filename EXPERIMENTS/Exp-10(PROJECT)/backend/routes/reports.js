import express from 'express';
import { emailConfigured, sendEmail } from '../mailer.js';
import Expense from '../models/Expense.js';
import Budget from '../models/Budget.js';
import { validateMonth, summarize, money, httpError } from '../utils/validation.js';

const router=express.Router();
let lastSent=0;
let sending=false;
router.get('/status',(_req,res)=>{
  res.json({configured:emailConfigured()});
});
router.post('/email',async(req,res,next)=>{
  let ownsLock=false;
  try {
    const month=validateMonth(req.body.month);
    if(!emailConfigured())throw httpError(503,'Configure EMAIL_USER, EMAIL_PASS and REPORT_TO in backend/.env first.');
    if(sending||Date.now()-lastSent<15000)throw httpError(429,'Please wait 15 seconds before sending another report.');
    sending=true;ownsLock=true;
    const [rows,budget]=await Promise.all([
      Expense.find({date:{$gte:month+'-01',$lte:month+'-31'}}),
      Budget.findOne({month})
    ]);
    const summary=summarize(rows);
    const limit=budget?.amountPaise||0;
    const body=[
      'Spendwise — Monthly Expense Report',
      'Month: '+month,
      'Total spent: '+money(summary.totalPaise),
      'Transactions: '+summary.count,
      'Monthly budget: '+(limit?money(limit):'Not set'),
      ...(limit?['Budget remaining: '+money(limit-summary.totalPaise)]:[]),
      '',
      'Category breakdown:',
      ...summary.categories.map(row=>row.category+': '+money(row.amountPaise)),
      '',
      'Generated from your Spendwise account.'
    ].join('\n');
    await sendEmail('Spendwise student expense report — '+month, body);
    lastSent=Date.now();
    res.json({message:'Report accepted by the mail provider.'});
  } catch(error){
    if(error.status)return next(error);
    console.error('Email failed:',error.code||error.message);
    next(httpError(502,'Email could not be sent. Check your SMTP settings and App Password.'));
  } finally {if(ownsLock)sending=false;}
});
export default router;
