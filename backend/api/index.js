const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const connectDB = require("../utils/db");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");
const generateToken = require("../utils/token");
const { protect, admin, registrationRoleGuard } = require("../utils/authMiddleware");

dotenv.config();

const app = express();

const allowedOrigins = (process.env.ALLOWED_ORIGINS || process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (!allowedOrigins.length || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));
app.options(/.*/, cors(corsOptions));
app.use(express.json({ limit: "1mb" }));

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatCartResponse = (user) => {
  const items = (user.cart || [])
    .filter((item) => item.productId)
    .map((item) => {
      const product = item.productId;
      const lineTotal = Number(product.price) * item.quantity;

      return {
        productId: product._id,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        category: product.category,
        stock: Number(product.stock),
        quantity: item.quantity,
        lineTotal
      };
    });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);

  return {
    success: true,
    items,
    subtotal
  };
};

const loadUserCart = async (userId) => {
  return User.findById(userId).populate("cart.productId");
};

const orderStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

const sanitizeShippingAddress = (shippingAddress = {}) => {
  return {
    fullName: typeof shippingAddress.fullName === "string" ? shippingAddress.fullName.trim() : "",
    addressLine: typeof shippingAddress.addressLine === "string" ? shippingAddress.addressLine.trim() : "",
    city: typeof shippingAddress.city === "string" ? shippingAddress.city.trim() : "",
    postalCode: typeof shippingAddress.postalCode === "string" ? shippingAddress.postalCode.trim() : "",
    country: typeof shippingAddress.country === "string" ? shippingAddress.country.trim() : "",
    phone: typeof shippingAddress.phone === "string" ? shippingAddress.phone.trim() : ""
  };
};

const validateShippingAddress = (shippingAddress) => {
  const requiredFields = ["fullName", "addressLine", "city", "postalCode", "country", "phone"];
  const missingField = requiredFields.find((field) => !shippingAddress[field]);
  return !missingField;
};

app.get("/api/test", async (req, res) => {
  try {
    await connectDB();
    return res.status(200).json({
      success: true,
      message: "API is working",
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message
    });
  }
});

app.post("/api/auth/register", registrationRoleGuard, async (req, res) => {
  try {
    if (!req.is("application/json")) {
      return res.status(415).json({ success: false, message: "Content-Type must be application/json" });
    }

    const { name, email, password } = req.body || {};
    const normalizedName = typeof name === "string" ? name.trim() : "";
    const normalizedEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
    const normalizedPassword = typeof password === "string" ? password : "";

    if (!normalizedName || !normalizedEmail || !normalizedPassword) {
      return res.status(400).json({ success: false, message: "name, email, and password are required" });
    }

    if (normalizedName.length < 2 || normalizedName.length > 60) {
      return res.status(400).json({ success: false, message: "Name must be between 2 and 60 characters" });
    }

    if (!emailRegex.test(normalizedEmail)) {
      return res.status(400).json({ success: false, message: "Please provide a valid email address" });
    }

    if (normalizedPassword.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    }

    await connectDB();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Email already in use" });
    }

    const user = await User.create({
      name: normalizedName,
      email: normalizedEmail,
      password: normalizedPassword,
      role: req.registrationRole || "user"
    });

    const token = generateToken({ userId: user._id, role: user.role });

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    if (error && error.code === 11000) {
      return res.status(409).json({ success: false, message: "Email already in use" });
    }

    if (error instanceof mongoose.Error.ValidationError) {
      const details = Object.values(error.errors || {}).map((item) => item.message);
      return res.status(400).json({
        success: false,
        message: details[0] || "Invalid registration data"
      });
    }

    if (error?.name === "MongoServerSelectionError") {
      return res.status(503).json({
        success: false,
        message: "Database unavailable. Please try again in a moment."
      });
    }

    if (typeof error?.message === "string" && error.message.includes("MONGODB_URI")) {
      return res.status(503).json({
        success: false,
        message: "Database is not configured correctly on the server"
      });
    }

    console.error("Register route failed:", error);
    return res.status(500).json({
      success: false,
      message: "Registration failed due to a server error"
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "email and password are required" });
    }

    await connectDB();

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken({ userId: user._id, role: user.role });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/protected", protect, (req, res) => {
  return res.status(200).json({
    success: true,
    message: "Protected data access granted",
    user: req.user
  });
});

// Product Routes
app.get("/api/products", async (req, res) => {
  try {
    await connectDB();
    const products = await Product.find({});
    res.status(200).json({ success: true, products });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.get("/api/products/:id", async (req, res) => {
  try {
    await connectDB();
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, product });
  } catch (error) {
    if (error instanceof mongoose.Error.CastError) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    res.status(500).json({ success: false, message: error.message });
  }
});

app.post("/api/products", protect, admin, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    await connectDB();
    const product = await Product.create({
      name,
      description,
      price,
      image,
      category,
      stock
    });
    res.status(201).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.put("/api/products/:id", protect, admin, async (req, res) => {
  try {
    const { name, description, price, image, category, stock } = req.body;
    await connectDB();
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    product.name = name || product.name;
    product.description = description || product.description;
    product.price = price !== undefined ? price : product.price;
    product.image = image || product.image;
    product.category = category || product.category;
    product.stock = stock !== undefined ? stock : product.stock;

    await product.save();
    res.status(200).json({ success: true, product });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.delete("/api/products/:id", protect, admin, async (req, res) => {
  try {
    await connectDB();
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

const getCartHandler = async (req, res) => {
  try {
    await connectDB();

    const user = await loadUserCart(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json(formatCartResponse(user));
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const addToCartHandler = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Valid productId is required" });
    }

    const requestedQty = Number(quantity);
    if (!Number.isInteger(requestedQty) || requestedQty <= 0) {
      return res.status(400).json({ success: false, message: "Quantity must be a positive integer" });
    }

    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    const user = await loadUserCart(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const existingItem = user.cart.find((item) => item.productId && item.productId._id.toString() === productId);
    const nextQuantity = existingItem ? existingItem.quantity + requestedQty : requestedQty;

    if (nextQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} item(s) available in stock`
      });
    }

    if (existingItem) {
      existingItem.quantity = nextQuantity;
    } else {
      user.cart.push({ productId, quantity: requestedQty });
    }

    await user.save();
    await user.populate("cart.productId");

    return res.status(200).json({
      ...formatCartResponse(user),
      message: "Item added to cart"
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateCartQuantityHandler = async (req, res) => {
  try {
    const productId = req.params.productId || req.body?.productId;
    const { quantity } = req.body;

    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    const nextQuantity = Number(quantity);
    if (!Number.isInteger(nextQuantity) || nextQuantity <= 0) {
      return res.status(400).json({ success: false, message: "Quantity must be a positive integer" });
    }

    await connectDB();

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    if (nextQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Only ${product.stock} item(s) available in stock`
      });
    }

    const user = await loadUserCart(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const cartItem = user.cart.find((item) => item.productId && item.productId._id.toString() === productId);
    if (!cartItem) {
      return res.status(404).json({ success: false, message: "Item not found in cart" });
    }

    cartItem.quantity = nextQuantity;

    await user.save();
    await user.populate("cart.productId");

    return res.status(200).json({
      ...formatCartResponse(user),
      message: "Cart updated"
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

const removeFromCartHandler = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ success: false, message: "Invalid product id" });
    }

    await connectDB();

    const user = await loadUserCart(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const initialLength = user.cart.length;
    user.cart = user.cart.filter((item) => item.productId && item.productId._id.toString() !== productId);

    if (user.cart.length === initialLength) {
      return res.status(404).json({ success: false, message: "Item not found in cart" });
    }

    await user.save();
    await user.populate("cart.productId");

    return res.status(200).json({
      ...formatCartResponse(user),
      message: "Item removed from cart"
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Cart Routes
app.get("/api/cart", protect, getCartHandler);
app.post("/api/cart", protect, addToCartHandler);
app.post("/api/cart/add", protect, addToCartHandler);
app.put("/api/cart", protect, updateCartQuantityHandler);
app.put("/api/cart/:productId", protect, updateCartQuantityHandler);
app.delete("/api/cart/:productId", protect, removeFromCartHandler);

// Order Routes
app.post("/api/orders", protect, async (req, res) => {
  try {
    const shippingAddress = sanitizeShippingAddress(req.body?.shippingAddress);
    if (!validateShippingAddress(shippingAddress)) {
      return res.status(400).json({ success: false, message: "Complete shipping address is required" });
    }

    await connectDB();

    const user = await loadUserCart(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!user.cart.length) {
      return res.status(400).json({ success: false, message: "Cart is empty" });
    }

    const items = [];
    let totalAmount = 0;

    for (const cartItem of user.cart) {
      const product = cartItem.productId;
      if (!product) {
        return res.status(400).json({ success: false, message: "One or more products are invalid" });
      }

      if (cartItem.quantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `Insufficient stock for ${product.name}`
        });
      }

      const price = Number(product.price);
      const lineTotal = price * cartItem.quantity;
      totalAmount += lineTotal;

      items.push({
        productId: product._id,
        name: product.name,
        image: product.image,
        price,
        quantity: cartItem.quantity
      });
    }

    // Reduce stock with rollback safety to avoid partial order writes.
    const reducedItems = [];
    for (const item of items) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.productId, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updatedProduct) {
        for (const reducedItem of reducedItems) {
          await Product.updateOne({ _id: reducedItem.productId }, { $inc: { stock: reducedItem.quantity } });
        }

        return res.status(409).json({
          success: false,
          message: `Stock changed while placing order. Please review your cart and try again.`
        });
      }

      reducedItems.push(item);
    }

    const order = await Order.create({
      userId: user._id,
      items,
      totalAmount,
      shippingAddress,
      status: "pending"
    });

    user.cart = [];
    await user.save();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to create order" });
  }
});

app.get("/api/orders/my", protect, async (req, res) => {
  try {
    await connectDB();
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
});

app.get("/api/orders", protect, admin, async (req, res) => {
  try {
    await connectDB();
    const orders = await Order.find({})
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    return res.status(200).json({ success: true, orders });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to fetch orders" });
  }
});

app.put("/api/orders/:id/status", protect, admin, async (req, res) => {
  try {
    const { id } = req.params;
    const nextStatus = typeof req.body?.status === "string" ? req.body.status.trim().toLowerCase() : "";

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid order id" });
    }

    if (!orderStatuses.includes(nextStatus)) {
      return res.status(400).json({ success: false, message: "Invalid order status" });
    }

    await connectDB();
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.status = nextStatus;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated",
      order
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Failed to update order status" });
  }
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "eStore backend is running"
  });
});

app.use((error, req, res, next) => {
  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON payload"
    });
  }

  return next(error);
});

module.exports = app;



