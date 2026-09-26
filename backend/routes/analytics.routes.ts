import express from "express";
import { getAnalytics } from "../controllers/analytics/analytics.controler";

const router = express.Router();

router.get("/", getAnalytics);

export default router;