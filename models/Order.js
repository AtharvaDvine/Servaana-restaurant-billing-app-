import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  items: [
    {
      menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "menu", required: true },
      quantity: { type: Number, required: true, min: 1 },
    },
  ],
  tableNumber: { type: Number, required: true }, // <-- new field
  totalAmount: { type: Number, required: true },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
  status: { type: String, enum: ["pending", "completed"], default: "pending" },
}, { timestamps: true });

const Order = mongoose.model("Order", orderSchema);
export default Order;