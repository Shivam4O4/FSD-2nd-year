import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'node:path';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import expenseRoutes from './routes/expenses.js';
import budgetRoutes from './routes/budgets.js';
import reportRoutes from './routes/reports.js';

const app=express();
const PORT=Number(process.env.PORT||5002);
const HOST=process.env.HOST||'127.0.0.1';
const origins=(process.env.FRONTEND_ORIGIN||'http://localhost:5175,http://127.0.0.1:5175').split(',').map(x=>x.trim());
app.disable('x-powered-by');
app.use(cors({origin(origin,cb){cb(null,!origin||origins.includes(origin));}}));
app.use(express.json({limit:'64kb'}));
app.get('/api/health',(_req,res)=>res.status(mongoose.connection.readyState===1?200:503).json({status:mongoose.connection.readyState===1?'connected':'disconnected'}));
app.use('/api/expenses',expenseRoutes);
app.use('/api/budgets',budgetRoutes);
app.use('/api/reports',reportRoutes);
app.use('/api',(_req,res)=>res.status(404).json({error:'API endpoint not found.'}));

// Serve the React production build when npm run build has been run.
const dist=fileURLToPath(new URL('../frontend/dist/',import.meta.url));
if(fs.existsSync(dist)){
  app.use(express.static(dist));
  app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html')));
}

app.use((err,_req,res,_next)=>{
  if(err.name==='ValidationError')return res.status(400).json({error:'Invalid expense or budget data.'});
  if(err.code===11000)return res.status(409).json({error:'This record already exists. Please try again.'});
  const status=err.status||500;
  if(status>=500)console.error(err.message);
  res.status(status).json({error:status===500?'Something went wrong on the server.':err.message});
});

async function start(){
  try{
    await mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/student_expense_tracker',{serverSelectionTimeoutMS:8000});
    console.log('Connected to MongoDB —',mongoose.connection.name);
    app.listen(PORT,HOST,()=>console.log('Backend running at http://'+HOST+':'+PORT));
  }catch(err){console.error('Could not start backend. Ensure MongoDB is running.',err.message);process.exitCode=1;}
}
start();
