import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 70 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, select: false },
  currency: { type: String, default: "INR", enum: ["INR","USD","EUR","GBP","AED","CAD","AUD","JPY"] }
}, { timestamps: true });
export default mongoose.model("User", userSchema);
