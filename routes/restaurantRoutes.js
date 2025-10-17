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
    });

    await newRestaurant.save();
    res.status(201).json({ message: "Restaurant registered successfully!", restaurant: newRestaurant });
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