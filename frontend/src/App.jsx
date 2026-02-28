import { Link, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Products from "./pages/Products";
import ProductDetails from "./pages/ProductDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import OrderHistory from "./pages/OrderHistory";
import AdminOrders from "./pages/AdminOrders";
import { useAuth } from "./context/AuthContext";
import { useCart } from "./context/CartContext";

function App() {
  const { isAuthenticated, logout, isAdmin, isUser } = useAuth();
  const { itemCount } = useCart();

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-md">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link className="text-xl font-bold tracking-tight text-slate-900" to="/">
            ShopX
          </Link>

          <div className="flex items-center gap-5 text-sm font-medium">
            <Link className="text-slate-600 hover:text-slate-900" to="/">
              Home
            </Link>
            {!isAuthenticated && (
              <Link className="text-slate-600 hover:text-slate-900" to="/products">
                Shop
              </Link>
            )}

            {!isAuthenticated && (
              <>
                <Link className="text-slate-600 hover:text-slate-900" to="/login">
                  Login
                </Link>
                <Link className="rounded-lg bg-slate-900 px-3 py-1.5 text-white" to="/register">
                  Register
                </Link>
              </>
            )}

            {isAuthenticated && (
              <>
                <Link className="text-slate-600 hover:text-slate-900" to="/dashboard">
                  Dashboard
                </Link>

                {isUser && (
                  <>
                    <Link className="text-slate-600 hover:text-slate-900" to="/products">
                      Shop
                    </Link>
                    <Link className="relative text-slate-600 hover:text-slate-900" to="/cart">
                      Cart
                      <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-xs text-white">{itemCount}</span>
                    </Link>
                    <Link className="text-slate-600 hover:text-slate-900" to="/orders">
                      My Orders
                    </Link>
                  </>
                )}

                {isAdmin && (
                  <>
                  <Link className="text-slate-600 hover:text-slate-900" to="/admin">
                    Admin Panel
                  </Link>
                  <Link className="text-slate-600 hover:text-slate-900" to="/admin/orders">
                    Manage Orders
                  </Link>
                  </>
                )}
                <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-white" onClick={logout} type="button">
                  Logout
                </button>
              </>
            )}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-10">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/order-success" element={<OrderSuccess />} />
            <Route path="/orders" element={<OrderHistory />} />
          </Route>
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
          </Route>
        </Routes>
      </main>
    </div>
  );
}

export default App;
