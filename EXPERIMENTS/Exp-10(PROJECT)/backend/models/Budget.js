import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
  month:{type:String,required:true,unique:true,match:/^\d{4}-(0[1-9]|1[0-2])$/},
  amountPaise:{type:Number,required:true,min:0,max:1000000000,validate:Number.isSafeInteger}
}, {id:false, timestamps:false});

export default mongoose.model('Budget', budgetSchema);
