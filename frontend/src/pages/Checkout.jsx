import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useCart } from "../context/CartContext";

const initialAddress = {
  fullName: "",
  addressLine: "",
  city: "",
  postalCode: "",
  country: "",
  phone: ""
};

function Checkout() {
  const navigate = useNavigate();
  const { items, subtotal, fetchCart } = useCart();
  const [shippingAddress, setShippingAddress] = useState(initialAddress);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const totalItems = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setShippingAddress((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await api.post("/api/orders", { shippingAddress });
      await fetchCart();
      navigate("/order-success", { state: { order: response.data.order }, replace: true });
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (!items.length) {
    return (
      <section className="rounded-xl bg-white p-6 shadow-md">
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="mt-2 text-slate-600">Your cart is empty. Add products before checkout.</p>
      </section>
    );
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[2fr,1fr]">
      <form className="space-y-4 rounded-xl bg-white p-6 shadow-md" onSubmit={handleSubmit}>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-600">Enter shipping information to place your order.</p>

        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="fullName" onChange={handleChange} placeholder="Full Name" required value={shippingAddress.fullName} />
        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="addressLine" onChange={handleChange} placeholder="Address" required value={shippingAddress.addressLine} />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="city" onChange={handleChange} placeholder="City" required value={shippingAddress.city} />
          <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="postalCode" onChange={handleChange} placeholder="Postal Code" required value={shippingAddress.postalCode} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="country" onChange={handleChange} placeholder="Country" required value={shippingAddress.country} />
          <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="phone" onChange={handleChange} placeholder="Phone" required value={shippingAddress.phone} />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="w-full rounded-xl bg-black px-4 py-2 text-white disabled:opacity-60" disabled={submitting} type="submit">
          {submitting ? "Placing order..." : "Place Order"}
        </button>
      </form>

      <aside className="h-fit rounded-xl bg-white p-5 shadow-md">
        <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
        <div className="mt-4 space-y-2 text-sm text-slate-600">
          <p>Items: {totalItems}</p>
          <p>Subtotal: ${subtotal.toFixed(2)}</p>
          <p className="text-base font-semibold text-slate-900">Total: ${subtotal.toFixed(2)}</p>
        </div>
      </aside>
    </section>
  );
}

export default Checkout;
