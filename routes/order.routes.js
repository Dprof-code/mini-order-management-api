const express = require("express");
const router = express.Router();
const requireAdmin = require("../middlewares/admin.middleware");
const orderController = require("../controllers/order.controller");

router.post("/", orderController.createOrder);
router.get("/", requireAdmin, orderController.getAllOrders);
router.patch("/:id/status", requireAdmin, orderController.updateOrderStatus);

module.exports = router;
