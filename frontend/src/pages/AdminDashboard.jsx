import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

function AdminDashboard() {
  const { isAdmin, loading: authLoading } = useAuth();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    image: "",
    category: "",
    stock: ""
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    fetchProducts();
  }, [isAdmin]);

  const fetchProducts = async () => {
    try {
      const response = await api.get("/api/products");
      if (response.data.success) {
        setProducts(response.data.products);
      }
    } catch {
      setMessage({ type: "error", text: "Failed to load products" });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setFormData({ name: "", description: "", price: "", image: "", category: "", stock: "" });
    setEditingProduct(null);
    setShowForm(false);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage({ type: "", text: "" });

    const payload = {
      ...formData,
      price: Number(formData.price),
      stock: Number(formData.stock)
    };

    try {
      if (editingProduct) {
        await api.put(`/api/products/${editingProduct._id}`, payload);
      } else {
        await api.post("/api/products", payload);
      }

      setMessage({ type: "success", text: `Product ${editingProduct ? "updated" : "added"} successfully` });
      resetForm();
      fetchProducts();
    } catch (apiError) {
      setMessage({ type: "error", text: apiError.response?.data?.message || "Unable to save product" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: String(product.price),
      image: product.image,
      category: product.category,
      stock: String(product.stock)
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product?")) {
      return;
    }

    try {
      await api.delete(`/api/products/${id}`);
      setMessage({ type: "success", text: "Product deleted" });
      fetchProducts();
    } catch (apiError) {
      setMessage({ type: "error", text: apiError.response?.data?.message || "Delete failed" });
    }
  };

  if (authLoading) {
    return <p className="text-sm text-slate-500">Checking permissions...</p>;
  }

  if (!isAdmin) {
    return <Navigate replace to="/" />;
  }

  return (
    <section className="grid gap-6 lg:grid-cols-[240px,1fr]">
      <aside className="rounded-xl bg-white p-4 shadow-md">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Admin Menu</h2>
        <nav className="mt-4 space-y-2">
          <span className="block rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white">Products</span>
          <Link className="block rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100" to="/admin/orders">
            Orders
          </Link>
          <span className="block rounded-lg px-3 py-2 text-sm text-slate-400">Users (coming soon)</span>
        </nav>
      </aside>

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
          <button
            className="rounded-lg bg-black px-4 py-2 text-sm font-medium text-white"
            onClick={() => {
              if (showForm) {
                resetForm();
              } else {
                setShowForm(true);
              }
            }}
            type="button"
          >
            {showForm ? "Close Form" : "Add Product"}
          </button>
        </div>

        {message.text && (
          <div className={`rounded-lg px-4 py-3 text-sm ${message.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            {message.text}
          </div>
        )}

        {showForm && (
          <form className="grid gap-4 rounded-xl bg-white p-5 shadow-md md:grid-cols-2" onSubmit={handleSubmit}>
            <input className="rounded-lg border border-slate-300 px-3 py-2" name="name" onChange={handleInputChange} placeholder="Product Name" required value={formData.name} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" name="category" onChange={handleInputChange} placeholder="Category" required value={formData.category} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" min="0" name="price" onChange={handleInputChange} placeholder="Price" required step="0.01" type="number" value={formData.price} />
            <input className="rounded-lg border border-slate-300 px-3 py-2" min="0" name="stock" onChange={handleInputChange} placeholder="Stock" required type="number" value={formData.stock} />
            <input className="md:col-span-2 rounded-lg border border-slate-300 px-3 py-2" name="image" onChange={handleInputChange} placeholder="Image URL" required type="url" value={formData.image} />
            <textarea className="md:col-span-2 rounded-lg border border-slate-300 px-3 py-2" name="description" onChange={handleInputChange} placeholder="Description" required rows="4" value={formData.description}></textarea>
            <button className="md:col-span-2 rounded-lg bg-slate-900 px-4 py-2 text-white disabled:opacity-60" disabled={submitting} type="submit">
              {submitting ? "Saving..." : editingProduct ? "Update Product" : "Add Product"}
            </button>
          </form>
        )}

        <div className="overflow-x-auto rounded-xl bg-white shadow-md">
          <table className="min-w-full text-sm">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Product</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Price</th>
                <th className="px-4 py-3 text-left font-semibold text-slate-600">Stock</th>
                <th className="px-4 py-3 text-right font-semibold text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan="4">Loading products...</td>
                </tr>
              ) : !products.length ? (
                <tr>
                  <td className="px-4 py-4 text-slate-500" colSpan="4">No products available.</td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr className="border-t border-slate-200" key={product._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img alt={product.name} className="h-10 w-10 rounded-md object-cover" src={product.image} />
                        <div>
                          <p className="font-medium text-slate-900">{product.name}</p>
                          <p className="text-xs text-slate-500">{product.category}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-700">${Number(product.price).toFixed(2)}</td>
                    <td className="px-4 py-3 text-slate-700">{product.stock}</td>
                    <td className="px-4 py-3 text-right">
                      <button className="mr-3 text-sm font-medium text-blue-600" onClick={() => handleEdit(product)} type="button">Edit</button>
                      <button className="text-sm font-medium text-red-600" onClick={() => handleDelete(product._id)} type="button">Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

export default AdminDashboard;
