import express from "express";
import Table from "../models/Table.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ Protect all routes
router.use(protect);

// ✅ GET all tables for a restaurant
router.get("/:restaurantId", async (req, res) => {
  try {
    const tables = await Table.find({ restaurantId: req.params.restaurantId });
    res.json(tables);
  } catch (err) {
    res.status(500).json({ message: "Error fetching tables", error: err.message });
  }
});

// ✅ POST tables setup (bulk insert, no uniqueness constraint)
router.post("/:restaurantId", async (req, res) => {
  try {
    const { tables } = req.body;

    if (!tables || !Array.isArray(tables)) {
      return res.status(400).json({ message: "Tables array required" });
    }

    // Remove old tables for this restaurant
    await Table.deleteMany({ restaurantId: req.params.restaurantId });

    const formattedTables = tables.map((t) => ({
      restaurantId: req.params.restaurantId,
      label: t.label || `Table-${Math.floor(Math.random() * 1000)}`,
      seats: t.seats || 4,
      areaName: t.areaName || "General",
      position: t.position || { x: 0, y: 0 },
      status: t.status || "free",
    }));

    const savedTables = await Table.insertMany(formattedTables);
    res.status(201).json({ message: "Tables saved successfully", tables: savedTables });
  } catch (err) {
    console.error("Error saving tables:", err);
    res.status(500).json({ message: "Error saving tables", error: err.message });
  }
});

// ✅ PUT update single table
router.put("/:restaurantId/:id", async (req, res) => {
  try {
    const updatedTable = await Table.findOneAndUpdate(
      { _id: req.params.id, restaurantId: req.params.restaurantId },
      req.body,
      { new: true }
    );
    if (!updatedTable)
      return res.status(404).json({ message: "Table not found" });
    res.json({ message: "Table updated successfully", table: updatedTable });
  } catch (err) {
    res.status(400).json({ message: "Error updating table", error: err.message });
  }
});

// ✅ DELETE a specific table
router.delete("/:restaurantId/:id", async (req, res) => {
  try {
    const deleted = await Table.findOneAndDelete({
      _id: req.params.id,
      restaurantId: req.params.restaurantId,
    });
    if (!deleted)
      return res.status(404).json({ message: "Table not found for this restaurant" });
    res.json({ message: "Table deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting table", error: err.message });
  }
});

export default router;