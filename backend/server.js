const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const cookieParser = require("cookie-parser");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./db");

const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");

dotenv.config();

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error("Set a valid JWT_SECRET");
    process.exit(1);
}

const app = express();

const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
    app.set("trust proxy", 1);
} else {
    app.use(cors({
        origin: "http://localhost:5173",
        credentials: true
    }));
}

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 60,
    standardHeaders: true,
    legacyHeaders: false
});


// Backend APIs

app.get("/api/health", (req, res) => {
    res.json({ message: "Backend running" });
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);

app.use("/api", (req, res) => {
    res.status(404).json({ message: "API not found" });
});


// React frontend

const frontendPath = path.join(__dirname, "../frontend/dist");

app.use(express.static(frontendPath));

app.use((req, res) => {

    if (req.method === "GET") {
        return res.sendFile(
            path.join(frontendPath, "index.html")
        );
    }

    res.status(404).json({ message: "Not found" });
});


const PORT = process.env.PORT || 5000;

connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});