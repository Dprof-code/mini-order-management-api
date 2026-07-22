require("dotenv").config();

const express = require("express");
const app = express();
const PORT = process.env.APP_PORT || 8001;

const orderRoutes = require("./routes/order.routes");

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is working",
  });
});

app.use("/orders", orderRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
