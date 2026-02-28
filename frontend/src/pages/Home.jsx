import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

function Home() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/api/products");
        const payload = response.data;
        const parsedProducts = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.products)
            ? payload.products
            : Array.isArray(payload?.data)
              ? payload.data
              : Array.isArray(payload?.data?.products)
                ? payload.data.products
                : [];

        setProducts(parsedProducts);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to fetch products. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="space-y-10">
      <section className="rounded-2xl bg-gradient-to-b from-slate-100 to-white px-6 py-16 shadow-sm md:px-10 md:py-20">
        <div className="grid items-center gap-8 md:grid-cols-2">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">Discover Amazing Products</h1>
            <p className="mt-4 max-w-xl text-base text-slate-600 sm:text-lg">
              Shop premium picks with fast delivery, quality materials, and deals updated every day.
            </p>
            <Link className="mt-8 inline-block rounded-lg bg-black px-6 py-3 font-medium text-white" to="/products">
              Shop Now
            </Link>
          </div>
          <div>
            <img
              alt="Featured shopping collection"
              className="h-64 w-full rounded-xl object-cover shadow-md md:h-80"
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80"
            />
          </div>
        </div>
      </section>

      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-900">Product Collection</h2>
          <p className="mt-2 text-slate-600">Browse what is trending right now.</p>
        </div>
        {user && (
          <div className="text-right">
            <p className="text-sm font-medium text-emerald-700">Welcome back, {user.name}!</p>
            {user.role === "admin" && <p className="mt-1 text-xs text-blue-600">Admin Access Enabled</p>}
          </div>
        )}
      </header>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-slate-900"></div>
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      ) : products.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-gray-500">No products found. Check back later!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id || product.id || product.name} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Home;
