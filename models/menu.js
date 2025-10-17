import mongoose from "mongoose";

const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true }, // e.g., Starter, Main Course, Dessert
  description: String, // optional
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
}, { timestamps: true });

const menu = mongoose.model("menu", menuSchema);
export default menu;