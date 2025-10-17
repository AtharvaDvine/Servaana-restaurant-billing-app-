import express from "express";
import Table from "../models/Table.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ All routes protected
router.use(protect);

// GET tables
router.get("/:restaurantId", async (req, res) => {
  try {
    const tables = await Table.find({ restaurantId: req.params.restaurantId });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new table
router.post("/:restaurantId", async (req, res) => {
  try {
    const newTable = new Table({
      ...req.body,
      restaurantId: req.params.restaurantId,
    });
    await newTable.save();
    res.status(201).json(newTable);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// PUT update
router.put("/:restaurantId/:id", async (req, res) => {
  try {
    const updatedTable = await Table.findOneAndUpdate(
      { _id: req.params.id, restaurantId: req.params.restaurantId },
      req.body,
      { new: true }
    );
    if (!updatedTable) return res.status(404).json({ message: "Table not found" });
    res.json(updatedTable);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE
router.delete("/:restaurantId/:id", async (req, res) => {
  try {
    const deleted = await Table.findOneAndDelete({
      _id: req.params.id,
      restaurantId: req.params.restaurantId,
    });
    if (!deleted) return res.status(404).json({ message: "Table not found" });
    res.json({ message: "Table deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;