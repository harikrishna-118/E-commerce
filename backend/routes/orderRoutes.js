const express = require("express");

const Order = require("../models/Order");
const Product = require("../models/Product");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, async (req, res) => {

    try {

        const { items, shippingAddress, paymentMethod } = req.body;

        if (!Array.isArray(items) || items.length === 0 || items.length > 30) {
            return res.status(400).json({
                message: "Invalid or empty cart"
            });
        }

        if (!["demo-online", "demo-cod"].includes(paymentMethod)) {
            return res.status(400).json({
                message: "Invalid payment method"
            });
        }

        const address = {};

        for (const field of ["name", "address", "city", "pincode"]) {

            const value = shippingAddress?.[field];

            if (typeof value !== "string" || !value.trim() || value.length > 250) {
                return res.status(400).json({
                    message: "Enter valid delivery details"
                });
            }

            address[field] = value.trim();
        }

        let subtotal = 0;

        const orderItems = [];
        const quantities = new Map();

        for (const item of items) {

            if (
                !item ||
                typeof item.productId !== "string" ||
                !/^[a-f0-9]{24}$/i.test(item.productId) ||
                !Number.isInteger(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > 100
            ) {
                return res.status(400).json({
                    message: "Invalid cart item"
                });
            }

            const product = await Product.findOne({
                _id: item.productId,
                active: true
            });

            const totalQuantity =
                (quantities.get(item.productId) || 0) + item.quantity;

            if (!product || product.stock < totalQuantity) {
                return res.status(400).json({
                    message: "Product unavailable or insufficient stock"
                });
            }

            if (
                product.sizes.length > 0 &&
                !product.sizes.includes(item.size)
            ) {
                return res.status(400).json({
                    message: "Select a valid product size"
                });
            }

            quantities.set(item.productId, totalQuantity);

            subtotal += product.price * item.quantity;

            orderItems.push({
                product: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                quantity: item.quantity,
                size: product.sizes.length ? item.size : ""
            });
        }

        const deliveryCharge = subtotal >= 1499 ? 0 : 79;

        const order = await Order.create({
            user: req.user._id,
            items: orderItems,
            shippingAddress: address,
            subtotal,
            deliveryCharge,
            totalAmount: subtotal + deliveryCharge,
            paymentMethod,
            paymentStatus:
                paymentMethod === "demo-online"
                    ? "simulated"
                    : "pending",
            orderStatus: "Placed"
        });

        res.status(201).json({
            message: "Demo order placed successfully",
            order
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to place order"
        });
    }
});


// Logged-in user's orders
router.get("/my-orders", protect, async (req, res) => {

    try {

        const orders = await Order.find({
            user: req.user._id
        }).sort({ createdAt: -1 });

        res.json(orders);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch orders"
        });
    }
});

module.exports = router;