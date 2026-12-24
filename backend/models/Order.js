const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        items: [
            {
                product: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },
                name: String,
                image: String,
                price: Number,
                quantity: Number,
                size: String
            }
        ],

        shippingAddress: {
            name: String,
            address: String,
            city: String,
            pincode: String
        },

        subtotal: Number,

        deliveryCharge: Number,

        totalAmount: Number,

        paymentMethod: {
            type: String,
            enum: ["demo-online", "demo-cod"],
            required: true
        },

        paymentStatus: {
            type: String,
            enum: ["simulated", "pending"],
            default: "pending"
        },

        orderStatus: {
            type: String,
            enum: [
                "Placed",
                "Processing",
                "Shipped",
                "Delivered"
            ],
            default: "Placed"
        }
    },

    { timestamps: true }
);

module.exports = mongoose.model("Order", orderSchema);