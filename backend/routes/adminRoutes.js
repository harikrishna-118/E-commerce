const express = require("express");

const Product = require("../models/Product");
const User = require("../models/User");
const Order = require("../models/Order");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

const router = express.Router();


// Every admin API requires admin access
router.use(protect, adminOnly);


// Dashboard statistics
router.get("/stats", async (req, res) => {

    try {

        const [products, customers, orders, sales] =
            await Promise.all([

                Product.countDocuments({ active: true }),

                User.countDocuments({ role: "customer" }),

                Order.countDocuments(),

                Order.aggregate([
                    {
                        $group: {
                            _id: null,
                            total: { $sum: "$totalAmount" }
                        }
                    }
                ])

            ]);

        res.json({
            products,
            customers,
            orders,
            orderValue: sales[0]?.total || 0
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch statistics"
        });
    }
});


// View products
router.get("/products", async (req, res) => {

    try {

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = 20;

        const products = await Product.find()
            .sort({ name: 1 })
            .skip((page - 1) * limit)
            .limit(limit);

        const total = await Product.countDocuments();

        res.json({
            products,
            total,
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
});


// Update price, stock and visibility
router.patch("/products/:id", async (req, res) => {

    try {

        const { price, stock, active, featured } = req.body;

        const updates = {};

        if (price !== undefined) {

            if (!Number.isInteger(price) || price < 1 || price > 9999999) {
                return res.status(400).json({
                    message: "Invalid price"
                });
            }

            updates.price = price;
        }

        if (stock !== undefined) {

            if (!Number.isInteger(stock) || stock < 0 || stock > 100000) {
                return res.status(400).json({
                    message: "Invalid stock"
                });
            }

            updates.stock = stock;
        }

        if (typeof active === "boolean") {
            updates.active = active;
        }

        if (typeof featured === "boolean") {
            updates.featured = featured;
        }

        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        res.json(product);

    } catch (error) {

        res.status(500).json({
            message: "Failed to update product"
        });
    }
});


// View all orders
router.get("/orders", async (req, res) => {

    try {

        const orders = await Order.find()
            .populate("user", "name")
            .sort({ createdAt: -1 })
            .limit(100);

        res.json(orders);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
});


// Update order status
router.patch("/orders/:id", async (req, res) => {

    try {

        const statuses = [
            "Placed",
            "Processing",
            "Shipped",
            "Delivered"
        ];

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({
                message: "Order not found"
            });
        }

        const nextStatus =
            statuses[statuses.indexOf(order.orderStatus) + 1];

        if (!nextStatus || req.body.orderStatus !== nextStatus) {

            return res.status(400).json({
                message: "Invalid order status transition"
            });
        }

        order.orderStatus = nextStatus;

        await order.save();

        res.json(order);

    } catch (error) {

        res.status(500).json({
            message: "Failed to update order"
        });
    }
});

module.exports = router;