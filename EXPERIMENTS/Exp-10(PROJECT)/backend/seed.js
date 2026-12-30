import 'dotenv/config';
import mongoose from 'mongoose';
import Expense from './models/Expense.js';
import Budget from './models/Budget.js';
import {localDate} from './utils/validation.js';

try{
  await mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/student_expense_tracker',{serverSelectionTimeoutMS:8000});
  if(await Expense.countDocuments()) {
    console.log('Seed skipped: expenses already exist. Your existing data was not modified.');
  }else{
    const today=new Date();
    const month=localDate(today).slice(0,7);
    const date=(daysAgo)=>month+'-'+String(Math.max(1,today.getDate()-daysAgo)).padStart(2,'0');
    const records=[
      ['Lunch at cafeteria',120,'Food & Dining','UPI',0],
      ['Metro recharge',250,'Transport','UPI',0],
      ['Stationery and notebook',180,'Books & Education','Cash',1],
      ['Weekly groceries',780,'Groceries','UPI',2],
      ['Mobile recharge',299,'Bills & Utilities','UPI',3],
      ['Movie tickets',350,'Entertainment','Card',4],
      ['Tea and snacks',85,'Food & Dining','Cash',5],
      ['Hostel supplies',540,'Hostel & Rent','UPI',6],
      ['Auto fare',90,'Transport','Cash',7],
      ['Pharmacy',220,'Health','UPI',8],
      ['Dinner with friends',420,'Food & Dining','UPI',10],
      ['Course reference book',460,'Books & Education','Card',12]
    ].map(([title,amount,category,paymentMethod,ago])=>({title,amountPaise:amount*100,category,paymentMethod,date:date(ago)}));
    await Expense.insertMany(records);
    await Budget.updateOne({month},{$setOnInsert:{amountPaise:600000}},{upsert:true});
    console.log('Inserted 12 sample expenses and a ₹6,000 budget (current month).');
  }
}catch(err){console.error('Seed failed:',err.message);process.exitCode=1;}
finally{await mongoose.disconnect();}
