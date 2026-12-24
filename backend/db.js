const mongoose = require("mongoose");

const connectDB = async () => {

    try {

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully");

        console.log("Host:", mongoose.connection.host);

        console.log("Database:", mongoose.connection.name);

        const userCount = await mongoose.connection
            .collection("users")
            .countDocuments();

        console.log("Total Users:", userCount);

    } catch (error) {

        console.error(error.message);
        process.exit(1);
    }
};

module.exports = connectDB;