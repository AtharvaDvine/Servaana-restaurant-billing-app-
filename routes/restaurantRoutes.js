import Menu from "../models/menu.js";
import Table from "../models/Table.js";
import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Restaurant from "../models/Restaurant.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ REGISTER new restaurant (Public)
router.post("/", async (req, res) => {
  try {
    const { name, ownerName, email, phone, address, password } = req.body;

    if (!name || !ownerName || !email || !password)
      return res.status(400).json({ message: "Name, ownerName, email, and password are required." });

    const existing = await Restaurant.findOne({ email });
    if (existing)
      return res.status(400).json({ message: "Restaurant with this email already exists." });

    const hashedPassword = await bcrypt.hash(password, 10);

    const newRestaurant = new Restaurant({
      name,
      ownerName,
      email,
      phone,
      address,
      password: hashedPassword,
      subscriptionActive: false, // default
      setupComplete: false      // default
    });

    await newRestaurant.save();

    const token = jwt.sign(
      { id: newRestaurant._id, email: newRestaurant.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Restaurant registered successfully!",
      restaurant: newRestaurant,
      subscriptionActive: newRestaurant.subscriptionActive,
      setupComplete: newRestaurant.setupComplete,
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ LOGIN (Public)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required." });

    const restaurant = await Restaurant.findOne({ email });
    if (!restaurant)
      return res.status(404).json({ message: "Restaurant not found." });

    const isMatch = await bcrypt.compare(password, restaurant.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid password." });

    const token = jwt.sign(
      { id: restaurant._id, email: restaurant.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Login successful!",
      restaurant: {
        id: restaurant._id,
        name: restaurant.name,
        email: restaurant.email,
        subscriptionActive: restaurant.subscriptionActive,
        setupComplete: restaurant.setupComplete,
      },
      token,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Protect all routes below
router.use(protect);

// ✅ GET all restaurants
router.get("/", async (req, res) => {
  try {
    const restaurants = await Restaurant.find();
    res.json(restaurants);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ GET one restaurant
router.get("/:id", async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found" });
    res.json(restaurant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ UPDATE
router.put("/:id", async (req, res) => {
  try {
    const updated = await Restaurant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Restaurant not found" });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// ✅ Full setup route to save menu (categories) and tables
router.put("/:id/setup", async (req, res) => {
  try {
    const { menuCategories, tables } = req.body; // expecting these names from frontend
    const restaurantId = req.params.id;

    // At least one of them should exist (allow restaurants to save only tables or only menu if needed)
    if ((!menuCategories || !Array.isArray(menuCategories)) && (!tables || !Array.isArray(tables))) {
      return res.status(400).json({ message: "Provide menuCategories (array) or tables (array)." });
    }

    // Confirm restaurant exists
    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) return res.status(404).json({ message: "Restaurant not found." });

    // Clear previous data if new data provided
    if (Array.isArray(menuCategories) && menuCategories.length > 0) {
      await Menu.deleteMany({ restaurantId });
      // Create a single Menu document for this restaurant (category-based)
      const menuDoc = new Menu({
        restaurantId,
        categories: menuCategories.map((c) => ({
          categoryName: c.categoryName || c.name || "Uncategorized",
          items: (c.items || []).map((it) => ({
            name: it.name,
            price: Number(it.price) || 0,
            description: it.description || "",
          })),
        })),
      });
      await menuDoc.save();
    }

    if (Array.isArray(tables) && tables.length > 0) {
      // remove previous tables for this restaurant
      await Table.deleteMany({ restaurantId });

      // Validate and save tables
      const preparedTables = tables.map((t, idx) => ({
        label: t.label || `Table-${idx + 1}`, // ensure label exists
        seats: Number(t.seats) || 4,
        status: t.status || "free",
        areaName: t.areaName || t.area || "General",
        position: t.position || { x: 0, y: 0 },
        restaurantId,
      }));

      await Table.insertMany(preparedTables);
    }

    // Mark setup complete
    restaurant.setupComplete = true;
    await restaurant.save();

    const savedMenu = await Menu.find({ restaurantId });
    const savedTables = await Table.find({ restaurantId });

    res.status(200).json({
      message: "Setup completed successfully",
      restaurant,
      savedMenu,
      savedTables,
    });
  } catch (err) {
    console.error("Setup save error:", err);
    res.status(500).json({ message: "Failed to save setup", error: err.message });
  }
});

// ✅ Mark setup complete
router.put("/:id/setup-complete", async (req, res) => {
  try {
    const updated = await Restaurant.findByIdAndUpdate(
      req.params.id,
      { setupComplete: true },
      { new: true }
    );
    res.json({ message: "Setup completed", restaurant: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ DELETE
router.delete("/:id", async (req, res) => {
  try {
    await Restaurant.findByIdAndDelete(req.params.id);
    res.json({ message: "Restaurant deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;