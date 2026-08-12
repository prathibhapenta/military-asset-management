import express from "express";

import {
  createTransfer,
  getTransfers
} from "../controllers/transferController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

import { authorizeRoles } from "../middleware/rbacMiddleware.js";

const router = express.Router();


// GET ALL TRANSFERS

router.get(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  getTransfers
);


// CREATE TRANSFER

router.post(
  "/",
  authenticateToken,
  authorizeRoles(
    "ADMIN",
    "BASE_COMMANDER",
    "LOGISTICS_OFFICER"
  ),
  createTransfer
);


export default router;