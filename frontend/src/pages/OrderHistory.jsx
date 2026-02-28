import { useEffect, useState } from "react";
import api from "../api/axios";

function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await api.get("/api/orders/my");
        setOrders(response.data.orders || []);
      } catch (apiError) {
        setError(apiError.response?.data?.message || "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  if (loading) {
    return <p className="text-slate-600">Loading orders...</p>;
  }

  return (
    <section className="space-y-4">
      <h1 className="text-3xl font-bold text-slate-900">Order History</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {!orders.length ? (
        <div className="rounded-xl bg-white p-5 shadow-md text-slate-600">No orders yet.</div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <article className="rounded-xl bg-white p-5 shadow-md" key={order._id}>
              <p className="text-xs text-slate-500">Order: {order._id}</p>
              <p className="mt-1 text-sm text-slate-600">Status: {order.status}</p>
              <p className="text-sm text-slate-600">Items: {order.items.reduce((sum, item) => sum + item.quantity, 0)}</p>
              <p className="mt-2 font-semibold text-slate-900">Total: ${Number(order.totalAmount).toFixed(2)}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default OrderHistory;
