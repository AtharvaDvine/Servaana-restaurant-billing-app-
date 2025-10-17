import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import tableRoutes from "./routes/tableRoutes.js"; 
import dashboardRoutes from "./routes/dashboardRoutes.js";
import restaurantRoutes from "./routes/restaurantRoutes.js";

dotenv.config();
const app = express();
app.use(express.json());
app.use(cors());

mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch(err => console.error("❌ MongoDB connection error:", err));

app.use("/menu", menuRoutes);
app.use("/orders", orderRoutes);
app.use("/tables", tableRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/restaurants", restaurantRoutes);

app.get("/", (req, res) => {
  res.send("Restaurant backend is running 🚀");
});

const PORT = process.env.PORT || 5005;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
