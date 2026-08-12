import express from "express";

import { getDashboard } from "../controllers/dashboardController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

import { authorizeRoles } from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getDashboard
);

export default router;