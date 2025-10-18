import mongoose from "mongoose";

const menuItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String },
});

const menuCategorySchema = new mongoose.Schema({
  categoryName: { type: String, required: true },
  items: [menuItemSchema], // Array of items within each category
});

const menuSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
  categories: [menuCategorySchema], // Array of categories with items
}, { timestamps: true });

export default mongoose.model("Menu", menuSchema);