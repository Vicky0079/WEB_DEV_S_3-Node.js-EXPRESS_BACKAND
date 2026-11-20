const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();

app.use(express.json());

// Product routes
app.use("/api/products", productRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Inventory Management API is Running");
});

// Error handling middleware - keep at the end
app.use(notFound);
app.use(errorHandler);

const startServer = async () => {
    await connectDB();

    app.listen(process.env.PORT, () => {
        console.log(`Server running on port ${process.env.PORT}`);
    });
};

startServer();
