const mongoose = require("mongoose");
const dotenv = require("dotenv");
const User = require("./models/User");

dotenv.config();

const ensureValue = (value, name) => {
  if (!value || !String(value).trim()) {
    throw new Error(`${name} is required`);
  }
  return String(value).trim();
};

async function createAdmin() {
  const mongoUri = process.env.MONGODB_URI;
  const name = ensureValue(process.env.ADMIN_NAME, "ADMIN_NAME");
  const email = ensureValue(process.env.ADMIN_EMAIL, "ADMIN_EMAIL").toLowerCase();
  const password = ensureValue(process.env.ADMIN_PASSWORD, "ADMIN_PASSWORD");

  if (password.length < 8) {
    throw new Error("ADMIN_PASSWORD must be at least 8 characters");
  }

  if (!mongoUri) {
    throw new Error("MONGODB_URI is not set");
  }

  if (mongoUri.includes("<") || mongoUri.includes(">")) {
    throw new Error("MONGODB_URI still contains placeholder values");
  }

  await mongoose.connect(mongoUri, { dbName: "estore" });

  const existingUser = await User.findOne({ email });

  if (!existingUser) {
    const admin = await User.create({
      name,
      email,
      password,
      role: "admin"
    });

    console.log(`Admin created successfully: ${admin.email}`);
    return;
  }

  existingUser.name = name;
  existingUser.role = "admin";

  // Only reset password when explicitly provided.
  if (process.env.RESET_ADMIN_PASSWORD === "true") {
    existingUser.password = password;
  }

  await existingUser.save();
  console.log(`User promoted to admin successfully: ${existingUser.email}`);
}

createAdmin()
  .catch((error) => {
    console.error("Failed to create admin:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
