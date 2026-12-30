import { Router } from "express";
import auth from "../middleware/auth.js";
import Transaction from "../models/Transaction.js";
import Budget from "../models/Budget.js";
import Goal from "../models/Goal.js";
const router = Router();
router.use(auth);

router.get("/overview", async (req, res, next) => {
  try {
    const { month = new Date().toISOString().slice(0,7) } = req.query;
    const start = new Date(`${month}-01T00:00:00.000Z`);
    const end = new Date(start); end.setUTCMonth(end.getUTCMonth() + 1);
    const transactions = await Transaction.find({ user: req.userId, date: { $gte: start, $lt: end } }).sort({ date: -1 });
    const budgets = await Budget.find({ user: req.userId, month });
    const goals = await Goal.find({ user: req.userId }).sort({ createdAt: -1 });
    const income = transactions.filter(t => t.type === "income").reduce((s,t) => s+t.amount,0);
    const expenses = transactions.filter(t => t.type === "expense").reduce((s,t) => s+t.amount,0);
    const byCategory = {};
    transactions.filter(t => t.type === "expense").forEach(t => byCategory[t.category] = (byCategory[t.category] || 0) + t.amount);
    res.json({ income, expenses, balance: income-expenses, transactions, budgets: budgets.map(b => ({...b.toObject(), spent: byCategory[b.category] || 0})), goals, byCategory });
  } catch (e) { next(e); }
});

router.route("/transactions")
  .get(async (req,res,next) => { try {
    const { month, type, search } = req.query; const q = { user: req.userId };
    if (month) { const start = new Date(`${month}-01`); const end = new Date(start); end.setMonth(end.getMonth()+1); q.date = {$gte:start,$lt:end}; }
    if (type && ["income","expense"].includes(type)) q.type = type;
    if (search) q.title = { $regex: search, $options: "i" };
    res.json(await Transaction.find(q).sort({date:-1}).limit(500));
  } catch(e){next(e);} })
  .post(async (req,res,next) => { try {
    const { title, amount, type, category, date, note } = req.body;
    if (!title?.trim() || !(Number(amount)>0) || !["income","expense"].includes(type) || !category) return res.status(400).json({message:"Please provide a title, positive amount, type and category."});
    res.status(201).json(await Transaction.create({user:req.userId,title,amount:Number(amount),type,category,date:date||new Date(),note}));
  } catch(e){next(e);} });
router.route("/transactions/:id")
  .patch(async(req,res,next)=>{try{const item=await Transaction.findOneAndUpdate({_id:req.params.id,user:req.userId},req.body,{new:true,runValidators:true});if(!item)return res.status(404).json({message:"Transaction not found."});res.json(item);}catch(e){next(e);}})
  .delete(async(req,res,next)=>{try{const item=await Transaction.findOneAndDelete({_id:req.params.id,user:req.userId});if(!item)return res.status(404).json({message:"Transaction not found."});res.json({message:"Transaction deleted."});}catch(e){next(e);}});

router.route("/budgets")
  .get(async(req,res,next)=>{try{res.json(await Budget.find({user:req.userId,month:req.query.month||new Date().toISOString().slice(0,7)}).sort({category:1}));}catch(e){next(e);}})
  .post(async(req,res,next)=>{try{const {category,limit,month}=req.body;if(!category||!(Number(limit)>0)||!month)return res.status(400).json({message:"Category, monthly limit and month are required."});const b=await Budget.findOneAndUpdate({user:req.userId,category,month},{user:req.userId,category,limit:Number(limit),month},{upsert:true,new:true,runValidators:true});res.status(201).json(b);}catch(e){next(e);}});
router.delete("/budgets/:id",async(req,res,next)=>{try{await Budget.findOneAndDelete({_id:req.params.id,user:req.userId});res.json({message:"Budget removed."});}catch(e){next(e);}});

router.route("/goals")
  .get(async(req,res,next)=>{try{res.json(await Goal.find({user:req.userId}).sort({createdAt:-1}));}catch(e){next(e);}})
  .post(async(req,res,next)=>{try{const {name,target,saved=0,deadline}=req.body;if(!name?.trim()||!(Number(target)>0))return res.status(400).json({message:"Goal name and a positive target are required."});res.status(201).json(await Goal.create({user:req.userId,name,target:Number(target),saved:Number(saved),deadline:deadline||null}));}catch(e){next(e);}});
router.patch("/goals/:id",async(req,res,next)=>{try{const item=await Goal.findOneAndUpdate({_id:req.params.id,user:req.userId},req.body,{new:true,runValidators:true});if(!item)return res.status(404).json({message:"Goal not found."});res.json(item);}catch(e){next(e);}});
router.delete("/goals/:id",async(req,res,next)=>{try{await Goal.findOneAndDelete({_id:req.params.id,user:req.userId});res.json({message:"Goal removed."});}catch(e){next(e);}});
export default router;
