import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const { items, subtotal, loading, updateCartQuantity, removeFromCart } = useCart();
  const [pendingId, setPendingId] = useState("");
  const [error, setError] = useState("");

  const updateQuantity = async (productId, quantity) => {
    setError("");
    setPendingId(productId);
    try {
      await updateCartQuantity(productId, quantity);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to update quantity");
    } finally {
      setPendingId("");
    }
  };

  const removeItem = async (productId) => {
    setError("");
    setPendingId(productId);
    try {
      await removeFromCart(productId);
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Failed to remove item");
    } finally {
      setPendingId("");
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Your Cart</h1>
        <p className="mt-1 text-slate-600">Review your items before checkout.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-slate-900" />
        </div>
      ) : !items.length ? (
        <div className="rounded-xl bg-white p-8 text-center shadow-md">
          <p className="text-slate-600">Your cart is empty.</p>
          <Link className="mt-4 inline-block text-sm font-medium text-slate-900 underline" to="/">
            Continue shopping
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <article className="rounded-xl bg-white p-4 shadow-md" key={item.productId}>
                <div className="flex gap-4">
                  <img alt={item.name} className="h-24 w-24 rounded-lg object-cover" src={item.image} />
                  <div className="flex-1">
                    <h2 className="font-semibold text-slate-900">{item.name}</h2>
                    <p className="text-sm text-slate-500">${Number(item.price).toFixed(2)} each</p>
                    <p className="mt-1 text-xs text-slate-500">Stock: {item.stock}</p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        className="h-8 w-8 rounded-lg border border-slate-300"
                        disabled={pendingId === item.productId || item.quantity <= 1}
                        onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                        type="button"
                      >
                        -
                      </button>
                      <span className="w-8 text-center font-medium">{item.quantity}</span>
                      <button
                        className="h-8 w-8 rounded-lg border border-slate-300"
                        disabled={pendingId === item.productId || item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                        type="button"
                      >
                        +
                      </button>
                      <button
                        className="ml-auto text-sm font-medium text-red-600"
                        disabled={pendingId === item.productId}
                        onClick={() => removeItem(item.productId)}
                        type="button"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  <p className="font-semibold text-slate-900">${Number(item.lineTotal).toFixed(2)}</p>
                </div>
              </article>
            ))}
          </div>

          <aside className="h-fit rounded-xl bg-white p-5 shadow-md">
            <h2 className="text-lg font-semibold text-slate-900">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Total</span>
                <span className="font-semibold text-slate-900">${subtotal.toFixed(2)}</span>
              </div>
            </div>
            <Link className="mt-4 block rounded-xl bg-black px-4 py-2 text-center text-white" to="/checkout">
              Checkout
            </Link>
          </aside>
        </div>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}
    </section>
  );
}

export default Cart;
