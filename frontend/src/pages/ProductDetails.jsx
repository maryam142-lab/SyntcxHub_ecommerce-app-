import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

const fallbackImage = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1400&q=80";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const response = await api.get(`/api/products/${id}`);
        if (response.data.success) {
          setProduct(response.data.product);
        }
      } catch {
        setError("Product not found");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const increaseQty = () => {
    if (product && quantity < product.stock) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decreaseQty = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: location } });
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      await addToCart(product._id, quantity);
      setMessage("Added to cart");
    } catch (apiError) {
      setMessage(apiError.response?.data?.message || "Failed to add to cart");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="py-12 text-center">
        <p className="text-lg text-red-600">{error || "Product not found"}</p>
        <button className="mt-4 text-slate-900 underline" onClick={() => navigate("/")} type="button">
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <section className="rounded-2xl bg-white p-6 shadow-lg">
      <div className="grid gap-8 md:grid-cols-2">
        <img
          alt={product.name}
          className="h-full w-full rounded-xl object-cover"
          onError={(event) => {
            event.currentTarget.src = fallbackImage;
          }}
          src={product.image || fallbackImage}
        />

        <div className="space-y-5">
          <h1 className="text-3xl font-bold text-slate-900">{product.name}</h1>
          <p className="text-2xl font-semibold text-slate-900">${Number(product.price).toFixed(2)}</p>
          <p className="text-slate-600">{product.description}</p>
          <p className={`text-sm font-semibold ${product.stock > 0 ? "text-emerald-600" : "text-red-600"}`}>
            {product.stock > 0 ? `In stock (${product.stock})` : "Out of stock"}
          </p>

          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-700">Quantity</span>
            <button className="h-8 w-8 rounded border border-slate-300" disabled={quantity <= 1} onClick={decreaseQty} type="button">-</button>
            <span className="w-8 text-center font-semibold">{quantity}</span>
            <button
              className="h-8 w-8 rounded border border-slate-300"
              disabled={quantity >= product.stock}
              onClick={increaseQty}
              type="button"
            >
              +
            </button>
          </div>

          <button
            className="w-full rounded-lg bg-black px-6 py-3 font-medium text-white disabled:opacity-50"
            disabled={product.stock === 0 || submitting}
            onClick={handleAddToCart}
            type="button"
          >
            {submitting ? "Adding..." : "Add to Cart"}
          </button>
          {message && <p className="text-sm text-slate-600">{message}</p>}
        </div>
      </div>
    </section>
  );
}

export default ProductDetails;
