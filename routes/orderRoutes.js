import express from "express";
import Order from "../models/Order.js";
import Menu from "../models/menu.js";
import Table from "../models/Table.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Protected routes
router.use(protect);

// GET all orders for a restaurant
router.get("/:restaurantId", async (req, res) => {
  try {
    const orders = await Order.find({ restaurantId: req.params.restaurantId })
      .populate("items.menuItem")
      .populate("table");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new order
router.post("/:restaurantId", async (req, res) => {
  try {
    const { items, tableId, notes, createdBy } = req.body;
    const restaurantId = req.params.restaurantId;

    if (!items?.length)
      return res.status(400).json({ message: "Order must have at least one item." });
    if (!tableId)
      return res.status(400).json({ message: "Table ID is required." });

    const table = await Table.findOne({ _id: tableId, restaurantId });
    if (!table) return res.status(404).json({ message: "Table not found." });

    let totalAmount = 0;
    const orderItems = [];

    for (const i of items) {
      const menuItem = await Menu.findById(i.menuItem);
      if (!menuItem)
        return res.status(404).json({ message: `Menu item not found: ${i.menuItem}` });
      totalAmount += menuItem.price * i.quantity;
      orderItems.push({
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: i.quantity,
      });
    }

    const newOrder = new Order({
      restaurantId,
      table: table._id,
      items: orderItems,
      totalAmount,
      notes,
      createdBy,
    });

    await newOrder.save();
    res.status(201).json(newOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update order status or details
router.put("/:restaurantId/:id", async (req, res) => {
  try {
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: req.params.id, restaurantId: req.params.restaurantId },
      req.body,
      { new: true }
    );
    if (!updatedOrder)
      return res.status(404).json({ message: "Order not found for this restaurant" });
    res.json(updatedOrder);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE order
router.delete("/:restaurantId/:id", async (req, res) => {
  try {
    const deleted = await Order.findOneAndDelete({
      _id: req.params.id,
      restaurantId: req.params.restaurantId,
    });
    if (!deleted)
      return res.status(404).json({ message: "Order not found for this restaurant" });
    res.json({ message: "Order deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;