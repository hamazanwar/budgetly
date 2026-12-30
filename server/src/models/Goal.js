import mongoose from "mongoose";
const schema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  target: { type: Number, required: true, min: 0.01 },
  saved: { type: Number, default: 0, min: 0 },
  deadline: { type: Date, default: null },
  color: { type: String, default: "#8b9bff" }
}, { timestamps: true });
export default mongoose.model("Goal", schema);
