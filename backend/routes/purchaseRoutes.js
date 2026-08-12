import express from "express";
import {
  createPurchase,
  getPurchases
} from "../controllers/purchaseController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

import {
  authorizeRoles
} from "../middleware/rbacMiddleware.js";

const router = express.Router();

router.get(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getPurchases
);

router.post(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  createPurchase
);

export default router;