import express from "express";

import {
  getDashboardMetrics,
  getBases,
  getEquipmentTypes
} from "../controllers/assetController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get(
  "/dashboard",
  authenticateToken,
  getDashboardMetrics
);

router.get(
  "/bases",
  authenticateToken,
  getBases
);

router.get(
  "/equipment",
  authenticateToken,
  getEquipmentTypes
);

export default router;