const { Order } = require("../models");

async function createOrder({ customerName, vendorName, productName, quantity, unitPrice, deliveryAddress }) {
  const totalAmount = quantity * unitPrice;

  return Order.create({
    customerName,
    vendorName,
    productName,
    quantity,
    unitPrice,
    totalAmount,
    deliveryAddress,
  });
}

async function getAllOrders() {
  return Order.findAll({ order: [["createdAt", "DESC"]] });
}

async function updateOrderStatus(id, status) {
  const order = await Order.findByPk(id);
  if (!order) return null;

  order.status = status;
  await order.save();
  return order;
}

module.exports = { createOrder, getAllOrders, updateOrderStatus };
