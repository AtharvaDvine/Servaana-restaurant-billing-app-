import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  label: { type: String, required: true }, // previously 'number', now flexible string
  seats: { type: Number, default: 4 },
  status: { type: String, enum: ["free", "occupied", "reserved"], default: "free" },
  areaName: { type: String, required: true }, // e.g., AC, Non-AC, Garden
  position: {
    x: { type: Number, default: 0 }, // optional coordinates for UI visualization
    y: { type: Number, default: 0 },
  },
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", required: true },
}, { timestamps: true });

const Table = mongoose.model("Table", tableSchema);
export default Table;