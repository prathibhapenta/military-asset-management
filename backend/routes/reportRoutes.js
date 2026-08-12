import express from "express";

import {
  getInventoryReport,
  getInventorySummary
} from "../controllers/reportController.js";

import {
  authenticateToken
} from "../middleware/authMiddleware.js";

import {
  authorizeRoles
} from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.get(
  "/inventory",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getInventoryReport
);

router.get(
  "/summary",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getInventorySummary
);

export default router;