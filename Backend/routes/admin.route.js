import express from "express";
import { registerAdmin, loginAdmin } from "../controller/admin.controller.js";

const router = express.Router();

// Define routes for Admin operations
router.post("/register", registerAdmin);
router.post("/login", loginAdmin);

// Export the router
export default router;
