import express from "express";
import menu from "../models/menu.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ All routes require valid JWT
router.use(protect);

// GET all menu items
router.get("/:restaurantId", async (req, res) => {
  try {
    const items = await menu.find({ restaurantId: req.params.restaurantId });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new menu item
router.post("/:restaurantId", async (req, res) => {
  try {
    const newItem = new menu({
      ...req.body,
      restaurantId: req.params.restaurantId,
    });
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update
router.put("/:id", async (req, res) => {
  try {
    const updatedItem = await menu.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  try {
    await menu.findByIdAndDelete(req.params.id);
    res.json({ message: "menu item deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;