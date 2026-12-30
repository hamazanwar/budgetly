import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import auth from "../middleware/auth.js";
const router = Router();
const tokenFor = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password || password.length < 8)
      return res.status(400).json({ message: "Enter your name, a valid email, and a password of at least 8 characters." });
    if (await User.findOne({ email: email.toLowerCase() })) return res.status(409).json({ message: "An account with this email already exists." });
    const user = await User.create({ name: name.trim(), email, password: await bcrypt.hash(password, 12) });
    res.status(201).json({ token: tokenFor(user._id), user: { id: user._id, name: user.name, email: user.email, currency: user.currency } });
  } catch (e) { next(e); }
});
router.post("/login", async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email?.toLowerCase() }).select("+password");
    if (!user || !(await bcrypt.compare(req.body.password || "", user.password))) return res.status(401).json({ message: "Email or password is incorrect." });
    res.json({ token: tokenFor(user._id), user: { id: user._id, name: user.name, email: user.email, currency: user.currency } });
  } catch (e) { next(e); }
});
router.get("/me", auth, async (req, res, next) => {
  try { const user = await User.findById(req.userId); res.json({ user: { id: user._id, name: user.name, email: user.email, currency: user.currency } }); }
  catch (e) { next(e); }
});
router.patch("/settings", auth, async (req, res, next) => {
  try {
    const allowed = ["INR","USD","EUR","GBP","AED","CAD","AUD","JPY"];
    if (!allowed.includes(req.body.currency)) return res.status(400).json({ message: "Unsupported currency." });
    const user = await User.findByIdAndUpdate(req.userId, { currency: req.body.currency }, { new: true });
    res.json({ currency: user.currency });
  } catch (e) { next(e); }
});
export default router;
