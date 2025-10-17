import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  number: { type: Number, required: true, unique: true }, // table number
  seats: { type: Number, default: 4 }, // optional
  status: { type: String, enum: ["free", "occupied"], default: "free" },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },

}, { timestamps: true });

const Table = mongoose.model("Table", tableSchema);
export default Table;