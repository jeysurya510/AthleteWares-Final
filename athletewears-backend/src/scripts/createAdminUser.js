const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("../models/User");

dotenv.config();

const createAdminUser = async () => {
  try {
    const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/athleteWears";
    await mongoose.connect(uri);
    console.log("✅ Connected to MongoDB:", mongoose.connection.name);

    await User.deleteMany({});
    console.log("🗑️  All users deleted");

    await User.create({
      name: "Super Admin",
      email: "admin@athletewears.com",
      password: "Admin@123", // ✅ PLAIN TEXT ONLY
      role: "admin",
      isActive: true,
      isEmailVerified: true,
    });

    await User.create({
      name: "Staff User",
      email: "staff@athletewears.com",
      password: "Staff@123",
      role: "staff",
      isActive: true,
      isEmailVerified: true,
    });

    await User.create({
      name: "Editor User",
      email: "editor@athletewears.com",
      password: "Editor@123",
      role: "editor",
      isActive: true,
      isEmailVerified: true,
    });

    console.log("✅ Users created successfully");
    await mongoose.disconnect();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

createAdminUser();
