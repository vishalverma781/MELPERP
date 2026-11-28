import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config();

import SuperAdmin from "./model/superAdminModel.js";
import authEssentials from "./controller/index.js";
import { dotenvVar } from "./config.js";

async function updateAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to DB");
    
    // Find the first SuperAdmin
    const admin = await SuperAdmin.findOne();
    if (admin) {
      console.log(`Found existing admin: ${admin.username}. Updating to match .env...`);
      
      const hash = await authEssentials.createHash(dotenvVar.ADMIN_PASSWORD, dotenvVar.SALT);
      
      admin.username = dotenvVar.ADMIN_USERNAME;
      admin.email = dotenvVar.ADMIN_EMAIL;
      admin.password = hash;
      
      await admin.save();
      console.log(`Successfully updated admin to Username: ${admin.username}, Email: ${admin.email}`);
    } else {
      console.log("No admin found in DB.");
    }
  } catch(err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}

updateAdmin();
