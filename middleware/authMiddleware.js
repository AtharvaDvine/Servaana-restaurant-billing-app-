import jwt from "jsonwebtoken";
import Restaurant from "../models/Restaurant.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // Check for token in header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];

      // Verify JWT
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Attach restaurant info (excluding password) to request
      req.restaurant = await Restaurant.findById(decoded.id).select("-password");

      if (!req.restaurant) {
        return res.status(404).json({ message: "Restaurant not found" });
      }

      next();
    } else {
      return res.status(401).json({ message: "Not authorized, no token" });
    }
  } catch (error) {
    console.error("❌ Auth Middleware Error:", error.message);
    return res.status(401).json({ message: "Not authorized, token failed" });
  }
};