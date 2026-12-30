import mongoose from 'mongoose';
import { CATEGORIES, METHODS, validDate } from '../utils/validation.js';

const expenseSchema = new mongoose.Schema({
  title:{type:String,required:true,trim:true,maxlength:80},
  amountPaise:{type:Number,required:true,min:1,max:1000000000,validate:Number.isSafeInteger},
  category:{type:String,enum:CATEGORIES,required:true},
  date:{type:String,required:true,validate:validDate,index:true},
  paymentMethod:{type:String,enum:METHODS,required:true},
  notes:{type:String,trim:true,maxlength:300,default:''}
}, {id:false, timestamps:false, toJSON:{transform(_doc, ret){
  ret.amount=ret.amountPaise/100;
  delete ret.__v;
  return ret;
}}});

export default mongoose.model('Expense', expenseSchema);
