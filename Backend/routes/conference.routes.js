import express from "express";
import {
  createConference,
  getMyConferences,
  finishConference,
} from "../controller/conference.controller.js";
import { protectAdmin } from "../middleware/auth.middleware.js";
import authUser from "../middleware/login.middleware.js";

const router = express.Router();

// Admin route to create a conference
router.post("/", protectAdmin, createConference);

// Admin can finish a conference
router.post("/:id/finish", protectAdmin, finishConference);

// Authenticated students can fetch conferences addressed to them
router.get("/my", authUser, getMyConferences);

export default router;
