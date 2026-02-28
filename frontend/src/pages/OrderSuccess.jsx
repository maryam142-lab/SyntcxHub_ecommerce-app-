import { Link, useLocation } from "react-router-dom";

function OrderSuccess() {
  const location = useLocation();
  const order = location.state?.order;

  return (
    <section className="mx-auto max-w-2xl space-y-5 rounded-lg border border-slate-200 bg-white p-6">
      <h1 className="text-3xl font-bold text-slate-900">Order Placed</h1>
      {!order ? (
        <p className="text-slate-600">Order completed successfully.</p>
      ) : (
        <>
          <p className="text-slate-600">Order ID: {order._id}</p>
          <p className="text-slate-600">Status: {order.status}</p>
          <p className="text-slate-600">Total: ${Number(order.totalAmount).toFixed(2)}</p>
        </>
      )}
      <div className="flex gap-4">
        <Link className="rounded bg-slate-900 px-4 py-2 text-white" to="/orders">
          View Orders
        </Link>
        <Link className="rounded border border-slate-300 px-4 py-2 text-slate-800" to="/">
          Continue Shopping
        </Link>
      </div>
    </section>
  );
}

export default OrderSuccess;
