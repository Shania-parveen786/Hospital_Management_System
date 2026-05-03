import mongoose from "mongoose";
import { config } from "dotenv";

// Load environment variables
config();

// Import the User model
import { User } from "./models/userSchema.js";

const createAdminUser = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_HOSPITAL_MANAGEMENT_SYSTEM",
    });
    console.log("Connected to database!");

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@hospital.com" });
    if (existingAdmin) {
      console.log("Admin user already exists! Removing old one...");
      await User.deleteOne({ email: "admin@hospital.com" });
      console.log("Old admin user removed.");
    }

    // Create admin user with plain password (schema will hash it)
    const adminUser = new User({
      firstName: "Admin",
      lastName: "User",
      email: "admin@hospital.com",
      phone: "1234567890",
      aadhaar: "123456789012",
      dob: new Date("1990-01-01"),
      gender: "Male",
      password: "admin123", // Plain password - schema will hash it
      role: "Admin",
    });

    await adminUser.save();
    console.log("✅ Admin user created successfully!");
    console.log("Email: admin@hospital.com");
    console.log("Password: admin123");
    console.log("You can now log in to the dashboard with these credentials.");

  } catch (error) {
    console.error("❌ Error creating admin user:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

createAdminUser(); 