import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user, isAdmin, isUser } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/api/orders/my");
        setOrders(response.data.orders || []);
      } catch {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  return (
    <section className="space-y-6">
      <div className="rounded-xl bg-white p-6 shadow-md">
        <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
        <p className="mt-2 text-slate-600">Welcome, {user?.name}. Manage your account and orders.</p>
        <div className="mt-4 text-sm text-slate-600">
          <p>Email: {user?.email}</p>
          <p>Role: {user?.role}</p>
        </div>
      </div>

      {isAdmin ? (
        <div className="grid gap-4 sm:grid-cols-3">
          <Link className="rounded-xl bg-white p-5 shadow-md" to="/admin">
            <h2 className="text-lg font-semibold text-slate-900">Manage Products</h2>
            <p className="mt-1 text-sm text-slate-600">Add, edit and remove products.</p>
          </Link>
          <Link className="rounded-xl bg-white p-5 shadow-md" to="/admin/orders">
            <h2 className="text-lg font-semibold text-slate-900">Manage Orders</h2>
            <p className="mt-1 text-sm text-slate-600">Update status and track fulfillment.</p>
          </Link>
          <Link className="rounded-xl bg-white p-5 shadow-md" to="/admin">
            <h2 className="text-lg font-semibold text-slate-900">Add Product</h2>
            <p className="mt-1 text-sm text-slate-600">Open admin panel and create new listings.</p>
          </Link>
        </div>
      ) : isUser ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Link className="rounded-xl bg-white p-5 shadow-md" to="/products">
              <h2 className="text-lg font-semibold text-slate-900">Shop</h2>
              <p className="mt-1 text-sm text-slate-600">Browse and discover products.</p>
            </Link>
            <Link className="rounded-xl bg-white p-5 shadow-md" to="/cart">
              <h2 className="text-lg font-semibold text-slate-900">Cart</h2>
              <p className="mt-1 text-sm text-slate-600">Review cart and proceed to checkout.</p>
            </Link>
            <Link className="rounded-xl bg-white p-5 shadow-md" to="/orders">
              <h2 className="text-lg font-semibold text-slate-900">My Orders</h2>
              <p className="mt-1 text-sm text-slate-600">Track all your recent orders.</p>
            </Link>
          </div>

          <div className="rounded-xl bg-white p-6 shadow-md">
            <h2 className="text-xl font-semibold text-slate-900">Order History</h2>
            {loading ? (
              <p className="mt-3 text-sm text-slate-600">Loading orders...</p>
            ) : !orders.length ? (
              <p className="mt-3 text-sm text-slate-600">No orders yet.</p>
            ) : (
              <div className="mt-4 space-y-3">
                {orders.slice(0, 5).map((order) => (
                  <div className="rounded-lg border border-slate-200 p-3" key={order._id}>
                    <p className="text-xs text-slate-500">{order._id}</p>
                    <p className="text-sm text-slate-700">Status: {order.status}</p>
                    <p className="font-medium text-slate-900">Total: ${Number(order.totalAmount).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            )}
            <Link className="mt-4 inline-block text-sm font-medium text-slate-900 underline" to="/orders">
              View all orders
            </Link>
          </div>
        </>
      ) : (
        <div className="rounded-xl bg-white p-6 shadow-md">
          <p className="text-slate-600">Unable to determine account role.</p>
        </div>
      )}
    </section>
  );
}

export default Dashboard;
