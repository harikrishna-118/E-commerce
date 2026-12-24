const express = require("express");
const Product = require("../models/Product");

const router = express.Router();

// GET products with search, filters and pagination
router.get("/", async (req, res) => {

    try {

        const {
            q,
            category,
            brand,
            color,
            minPrice,
            maxPrice,
            featured,
            sort
        } = req.query;

        const page = Math.max(1, parseInt(req.query.page) || 1);
        const limit = 24;

        const baseFilter = { active: true };

        // Search
        if (typeof q === "string" && q.trim()) {

            const search = q.trim().slice(0, 100)
                .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

            baseFilter.$or = [
                { name: { $regex: search, $options: "i" } },
                { category: { $regex: search, $options: "i" } },
                { brand: { $regex: search, $options: "i" } }
            ];
        }

        // Category and featured products
        if (typeof category === "string" && category) {
            baseFilter.category = category;
        }

        if (featured === "true") {
            baseFilter.featured = true;
        }

        const filter = { ...baseFilter };

        // Brand and color
        if (typeof brand === "string" && brand) {
            filter.brand = brand;
        }

        if (typeof color === "string" && color) {
            filter.color = color;
        }

        // Price range
        if (
            minPrice !== undefined &&
            Number.isFinite(Number(minPrice))
        ) {
            filter.price = { $gte: Number(minPrice) };
        }

        if (
            maxPrice !== undefined &&
            Number.isFinite(Number(maxPrice))
        ) {
            filter.price = {
                ...filter.price,
                $lte: Number(maxPrice)
            };
        }

        // Sorting
        let sortBy = { featured: -1, sku: 1 };

        if (sort === "price-low") {
            sortBy = { price: 1, sku: 1 };
        }

        if (sort === "price-high") {
            sortBy = { price: -1, sku: 1 };
        }

        const [products, total, brands, colors] =
            await Promise.all([

                Product.find(filter)
                    .sort(sortBy)
                    .skip((page - 1) * limit)
                    .limit(limit),

                Product.countDocuments(filter),

                Product.distinct("brand", baseFilter),

                Product.distinct("color", baseFilter)

            ]);

        res.json({
            products,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            brands,
            colors
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch products"
        });
    }
});


// GET categories
router.get("/categories", async (req, res) => {

    try {

        const categories = await Product.aggregate([
            { $match: { active: true } },

            {
                $group: {
                    _id: "$category",
                    image: { $first: "$image" },
                    count: { $sum: 1 }
                }
            },

            {
                $project: {
                    _id: 0,
                    name: "$_id",
                    image: 1,
                    count: 1
                }
            },

            { $sort: { name: 1 } }
        ]);

        res.json(categories);

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch categories"
        });
    }
});
router.get("/:id", async (req, res) => {

    try {

        const { id } = req.params;

        if (!/^[a-f0-9]{24}$/i.test(id)) {
            return res.status(400).json({
                message: "Invalid product ID"
            });
        }

        const product = await Product.findOne({
            _id: id,
            active: true
        });

        if (!product) {
            return res.status(404).json({
                message: "Product not found"
            });
        }

        const relatedProducts = await Product.find({
            category: product.category,
            active: true,
            _id: { $ne: product._id }
        })
            .sort({ featured: -1, sku: 1 })
            .limit(8);

        res.json({
            product,
            relatedProducts
        });

    } catch (error) {

        res.status(500).json({
            message: "Failed to fetch product details"
        });
    }
});
module.exports = router;