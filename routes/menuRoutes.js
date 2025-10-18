import express from "express";
import Menu from "../models/menu.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ✅ All routes require valid JWT
router.use(protect);

// ✅ GET full menu for a restaurant
router.get("/:restaurantId", async (req, res) => {
  try {
    const menu = await Menu.findOne({ restaurantId: req.params.restaurantId });
    if (!menu) {
      return res.json({ categories: [] }); // no menu yet
    }
    res.json(menu);
  } catch (err) {
    res.status(500).json({ message: "Error fetching menu", error: err.message });
  }
});

// ✅ POST full menu setup (used in SetupPage)
router.post("/:restaurantId", async (req, res) => {
  try {
    const { categories } = req.body;
    if (!categories || !Array.isArray(categories)) {
      return res.status(400).json({ message: "Categories array required" });
    }

    // Replace old menu entirely for that restaurant
    await Menu.deleteOne({ restaurantId: req.params.restaurantId });

    const newMenu = new Menu({
      restaurantId: req.params.restaurantId,
      categories,
    });

    await newMenu.save();
    res.status(201).json({ message: "Menu saved successfully", menu: newMenu });
  } catch (err) {
    console.error("Menu save error:", err);
    res.status(500).json({ message: "Error saving menu", error: err.message });
  }
});

// ✅ Add or update a single category
router.put("/:restaurantId/category", async (req, res) => {
  try {
    const { categoryName, items } = req.body;
    const menu = await Menu.findOne({ restaurantId: req.params.restaurantId });

    if (!menu) {
      const newMenu = new Menu({
        restaurantId: req.params.restaurantId,
        categories: [{ categoryName, items }],
      });
      await newMenu.save();
      return res.status(201).json(newMenu);
    }

    const existingCat = menu.categories.find(c => c.categoryName === categoryName);
    if (existingCat) {
      existingCat.items = items;
    } else {
      menu.categories.push({ categoryName, items });
    }

    await menu.save();
    res.json({ message: "Category updated", menu });
  } catch (err) {
    res.status(400).json({ message: "Error updating category", error: err.message });
  }
});

export default router;