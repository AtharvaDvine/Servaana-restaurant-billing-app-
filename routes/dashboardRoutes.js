import express from "express";
import Table from "../models/Table.js";
import Order from "../models/Order.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Protected routes
router.use(protect);

// GET dashboard data
router.get("/:restaurantId", async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const tables = await Table.find({ restaurantId });
    const orders = await Order.find({ restaurantId }).populate("items.menuItem");

    const dashboardData = tables.map((table) => ({
      table,
      orders: orders.filter((o) => o.tableNumber === table.number),
    }));

    res.json(dashboardData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT mark order complete
router.put("/:restaurantId/orders/:id/complete", async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, restaurantId: req.params.restaurantId },
      { status: "completed" },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;