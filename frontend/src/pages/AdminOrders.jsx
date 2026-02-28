import { useEffect, useState } from "react";
import api from "../api/axios";

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingId, setSavingId] = useState("");

  const fetchOrders = async () => {
    try {
      const response = await api.get("/api/orders");
      setOrders(response.data.orders || []);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const updateStatus = async (orderId, status) => {
    setSavingId(orderId);
    setError("");

    try {
      const response = await api.put(`/api/orders/${orderId}/status`, { status });
      setOrders((prev) =>
        prev.map((order) => (order._id === orderId ? { ...order, status: response.data.order.status } : order))
      );
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update status");
    } finally {
      setSavingId("");
    }
  };

  if (loading) {
    return <p className="text-slate-600">Loading orders...</p>;
  }

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Admin Orders</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="overflow-x-auto rounded-xl bg-white shadow-md">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-4 py-3 text-left">Order ID</th>
              <th className="px-4 py-3 text-left">User</th>
              <th className="px-4 py-3 text-left">Total</th>
              <th className="px-4 py-3 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {!orders.length ? (
              <tr>
                <td className="px-4 py-3 text-slate-500" colSpan="4">No orders found.</td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr className="border-t border-slate-200" key={order._id}>
                  <td className="px-4 py-3">{order._id}</td>
                  <td className="px-4 py-3">{order.userId?.email || "N/A"}</td>
                  <td className="px-4 py-3">${Number(order.totalAmount).toFixed(2)}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded-xl border border-slate-300 px-3 py-1"
                      disabled={savingId === order._id}
                      onChange={(event) => updateStatus(order._id, event.target.value)}
                      value={order.status}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminOrders;
