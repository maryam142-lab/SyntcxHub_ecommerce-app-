import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const fallbackImage = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=80";

function ProductCard({ product }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      await addToCart(product._id, 1);
      setMessage("Added to cart");
    } catch (error) {
      setMessage(error.response?.data?.message || "Failed to add to cart");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="rounded-xl bg-white p-4 shadow-lg transition hover:scale-105">
      <Link to={`/product/${product._id}`}>
        <img
          alt={product.name}
          className="h-52 w-full rounded-lg object-cover"
          onError={(event) => {
            event.currentTarget.src = fallbackImage;
          }}
          src={product.image || fallbackImage}
        />
      </Link>
      <div className="mt-4 space-y-3">
        <h3 className="truncate text-lg font-semibold text-slate-900">{product.name}</h3>
        <p className="line-clamp-2 text-sm text-slate-600">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-slate-900">${Number(product.price).toFixed(2)}</span>
          <span className={`text-xs font-medium ${product.stock > 0 ? "text-emerald-600" : "text-red-600"}`}>
            {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Link
            className="rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-medium text-slate-700"
            to={`/product/${product._id}`}
          >
            View Details
          </Link>
          <button
            className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white disabled:opacity-50"
            disabled={product.stock === 0 || submitting}
            onClick={handleAddToCart}
            type="button"
          >
            {submitting ? "Adding..." : "Add to Cart"}
          </button>
        </div>
        {message && <p className="text-xs text-slate-600">{message}</p>}
      </div>
    </article>
  );
}

export default ProductCard;
