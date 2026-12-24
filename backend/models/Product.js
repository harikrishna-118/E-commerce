const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        sku: { type: String, required: true, unique: true },
        name: { type: String, required: true },
        category: { type: String, required: true },
        brand: String,
        color: String,
        price: { type: Number, required: true, min: 0 },
        originalPrice: Number,
        description: String,
        image: { type: String, required: true },
        images: [String],
        sizes: [String],
        model: String,
        material: String,
        stock: { type: Number, default: 0, min: 0 },
        featured: { type: Boolean, default: false },
        active: { type: Boolean, default: true }
    },
    { timestamps: true }
);

productSchema.index({ category: 1, price: 1 });

module.exports = mongoose.model("Product", productSchema);