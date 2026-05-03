import mongoose from "mongoose";
import { config } from "dotenv";

// Load environment variables
config();

// Import the User model
import { User } from "./models/userSchema.js";

const listUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI, {
      dbName: "MERN_STACK_HOSPITAL_MANAGEMENT_SYSTEM",
    });
    console.log("Connected to database!");

    // Get all users
    const users = await User.find({}).select('-password');
    
    if (users.length === 0) {
      console.log("No users found in the database.");
    } else {
      console.log(`Found ${users.length} user(s):`);
      users.forEach((user, index) => {
        console.log(`${index + 1}. ${user.firstName} ${user.lastName} (${user.email}) - Role: ${user.role} - Aadhaar: ${user.aadhaar}`);
      });
    }

    // Check specifically for admin users
    const adminUsers = await User.find({ role: "Admin" }).select('-password');
    if (adminUsers.length > 0) {
      console.log(`\n✅ Found ${adminUsers.length} admin user(s):`);
      adminUsers.forEach((admin, index) => {
        console.log(`${index + 1}. ${admin.firstName} ${admin.lastName} (${admin.email})`);
      });
    } else {
      console.log("\n❌ No admin users found. You need to create one.");
    }

  } catch (error) {
    console.error("❌ Error listing users:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

listUsers(); 