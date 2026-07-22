const orderService = require("../services/order.service");
const ORDER_STATUSES = require("../constants/orderStatus");

function validator(body) {
  const errors = [];

  if (!body) {
    errors.push(
      "customerName is required",
      "vendorName is required",
      "productName is required",
      "deliveryAddress is required",
      "quantity is required",
      "unitPrice is required",
    );

    return errors;
  }

  const {
    customerName,
    vendorName,
    productName,
    quantity,
    unitPrice,
    deliveryAddress,
  } = body;

  if (!customerName || !String(customerName).trim())
    errors.push("customerName is required");
  if (!vendorName || !String(vendorName).trim())
    errors.push("vendorName is required");
  if (!productName || !String(productName).trim())
    errors.push("productName is required");
  if (!deliveryAddress || !String(deliveryAddress).trim())
    errors.push("deliveryAddress is required");

  if (
    quantity === undefined ||
    quantity === null ||
    !Number.isInteger(Number(quantity)) ||
    Number(quantity) <= 0
  ) {
    errors.push("quantity must be a positive integer");
  }

  if (
    unitPrice === undefined ||
    unitPrice === null ||
    isNaN(Number(unitPrice)) ||
    Number(unitPrice) <= 0
  ) {
    errors.push("unitPrice must be a positive number");
  }

  return errors;
}

async function createOrder(req, res) {
  const errors = validator(req.body);
  if (errors.length) {
    return res.status(400).json({ errors });
  }

  try {
    const order = await orderService.createOrder({
      ...req.body,
      quantity: Number(req.body.quantity),
      unitPrice: Number(req.body.unitPrice),
    });
    return res.status(201).json(order);
  } catch (err) {
    if (err.name === "SequelizeValidationError") {
      return res.status(400).json({ errors: err.errors.map((e) => e.message) });
    }
    console.error(err);
    return res.status(500).json({ message: "Failed to create order" });
  }
}

async function getAllOrders(req, res) {
  try {
    const orders = await orderService.getAllOrders();
    return res.status(200).json(orders);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch orders" });
  }
}

async function updateOrderStatus(req, res) {
  const { status } = req.body;

  if (!status || !ORDER_STATUSES.includes(status)) {
    return res.status(400).json({
      errors: [`status must be one of: ${ORDER_STATUSES.join(", ")}`],
    });
  }

  try {
    const order = await orderService.updateOrderStatus(req.params.id, status);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    return res.status(200).json(order);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update order status" });
  }
}

module.exports = { createOrder, getAllOrders, updateOrderStatus };
