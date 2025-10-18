import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerName: { type: String, required: true },
  email: { 
    type: String, 
    required: true, 
    unique: true, 
    match: [/.+@.+\..+/, "Please fill a valid email address"] 
  },
  phone: { type: String },
  address: { type: String },
  password: { type: String, required: true },
  subscriptionActive: { type: Boolean, default: false },
  setupComplete: { type: Boolean, default: false },
  subscriptionType: { type: String, enum: ["free", "basic", "premium"], default: "free" },
  tokenVersion: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

restaurantSchema.index({ setupComplete: 1 });

export default mongoose.model("Restaurant", restaurantSchema);