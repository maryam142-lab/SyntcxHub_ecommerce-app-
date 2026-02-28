const mongoose = require("mongoose");
const dotenv = require("dotenv");
const Product = require("./models/Product");

dotenv.config();

const sampleProducts = [
  {
    name: "Classic White Sneakers",
    description: "Everyday lightweight sneakers with cushioned sole and breathable upper.",
    price: 59.99,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80",
    category: "Footwear",
    stock: 35
  },
  {
    name: "Minimal Black Hoodie",
    description: "Soft fleece hoodie designed for comfort and clean streetwear style.",
    price: 44.5,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=1200&q=80",
    category: "Apparel",
    stock: 28
  },
  {
    name: "Slim Fit Denim Jacket",
    description: "Classic denim jacket with modern slim fit and durable stitching.",
    price: 79.0,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80",
    category: "Apparel",
    stock: 18
  },
  {
    name: "Wireless Noise-Canceling Headphones",
    description: "Over-ear headphones with deep bass, ANC, and 30-hour battery life.",
    price: 129.99,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
    category: "Electronics",
    stock: 22
  },
  {
    name: "Portable Bluetooth Speaker",
    description: "Compact speaker with powerful sound and IPX7 water resistance.",
    price: 49.99,
    image: "https://images.unsplash.com/photo-1589003077984-894e133dabab?auto=format&fit=crop&w=1200&q=80",
    category: "Electronics",
    stock: 40
  },
  {
    name: "Smart Fitness Watch",
    description: "Track workouts, sleep, and heart rate with all-day activity insights.",
    price: 99.99,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
    category: "Electronics",
    stock: 30
  },
  {
    name: "Ergonomic Office Chair",
    description: "Adjustable lumbar support chair built for long hours of productivity.",
    price: 189.0,
    image: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455?auto=format&fit=crop&w=1200&q=80",
    category: "Furniture",
    stock: 12
  },
  {
    name: "Wooden Study Desk",
    description: "Spacious solid-wood desk with cable slots and minimalist finish.",
    price: 249.99,
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=1200&q=80",
    category: "Furniture",
    stock: 10
  },
  {
    name: "Ceramic Coffee Mug Set",
    description: "Set of 4 premium ceramic mugs suitable for hot and cold drinks.",
    price: 24.99,
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=1200&q=80",
    category: "Home & Kitchen",
    stock: 55
  },
  {
    name: "Stainless Steel Cookware Set",
    description: "5-piece induction-ready cookware with heat-resistant handles.",
    price: 139.99,
    image: "https://images.unsplash.com/photo-1584990347449-a4f5f9fa091b?auto=format&fit=crop&w=1200&q=80",
    category: "Home & Kitchen",
    stock: 16
  },
  {
    name: "LED Desk Lamp",
    description: "Dimmable LED lamp with adjustable neck and eye-protection mode.",
    price: 29.99,
    image: "https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=1200&q=80",
    category: "Home & Kitchen",
    stock: 44
  },
  {
    name: "Organic Cotton Bedsheet Set",
    description: "Breathable queen-size cotton bedsheet set with pillow covers.",
    price: 54.99,
    image: "https://images.unsplash.com/photo-1505693314120-0d443867891c?auto=format&fit=crop&w=1200&q=80",
    category: "Home & Kitchen",
    stock: 26
  },
  {
    name: "Gaming Mechanical Keyboard",
    description: "RGB mechanical keyboard with tactile switches and anti-ghosting.",
    price: 74.99,
    image: "https://images.unsplash.com/photo-1517336714739-489689fd1ca8?auto=format&fit=crop&w=1200&q=80",
    category: "Electronics",
    stock: 24
  },
  {
    name: "UltraWide Monitor 29-inch",
    description: "29-inch ultrawide display ideal for multitasking and entertainment.",
    price: 279.99,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=1200&q=80",
    category: "Electronics",
    stock: 14
  },
  {
    name: "Travel Backpack 35L",
    description: "Water-resistant backpack with laptop sleeve and multi-pocket storage.",
    price: 64.99,
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    category: "Accessories",
    stock: 33
  },
  {
    name: "Polarized Sunglasses",
    description: "UV400 polarized sunglasses with lightweight metal frame.",
    price: 34.99,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=80",
    category: "Accessories",
    stock: 50
  },
  {
    name: "Leather Wallet",
    description: "Slim genuine leather wallet with RFID blocking technology.",
    price: 27.99,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1200&q=80",
    category: "Accessories",
    stock: 46
  },
  {
    name: "Yoga Mat Pro",
    description: "Non-slip yoga mat with extra cushioning for home workouts.",
    price: 31.99,
    image: "https://images.unsplash.com/photo-1599447421388-58d87fd2dbf9?auto=format&fit=crop&w=1200&q=80",
    category: "Sports",
    stock: 38
  },
  {
    name: "Adjustable Dumbbell Pair",
    description: "Space-saving adjustable dumbbells for progressive strength training.",
    price: 199.99,
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1200&q=80",
    category: "Sports",
    stock: 11
  },
  {
    name: "Running Performance T-Shirt",
    description: "Moisture-wicking t-shirt designed for comfort during intense runs.",
    price: 22.99,
    image: "https://images.unsplash.com/photo-1527719327859-c6ce80353573?auto=format&fit=crop&w=1200&q=80",
    category: "Apparel",
    stock: 60
  }
];

async function seedProducts() {
  try {
    const mongoUri = process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error("MONGODB_URI is missing in backend/.env");
    }

    if (mongoUri.includes("<") || mongoUri.includes(">")) {
      throw new Error("MONGODB_URI still has placeholder values. Set real Atlas username/password first.");
    }

    await mongoose.connect(mongoUri, { dbName: "estore" });

    const names = sampleProducts.map((product) => product.name);
    const existingProducts = await Product.find({ name: { $in: names } }).select("name -_id");
    const existingNameSet = new Set(existingProducts.map((product) => product.name));

    const productsToInsert = sampleProducts.filter((product) => !existingNameSet.has(product.name));

    if (!productsToInsert.length) {
      console.log("Seeding skipped: sample products already exist. No duplicates inserted.");
      return;
    }

    const inserted = await Product.insertMany(productsToInsert);
    const totalProducts = await Product.countDocuments();

    console.log(
      "Seeding successful: inserted",
      inserted.length,
      "products. Total products in DB:",
      totalProducts
    );
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedProducts();
