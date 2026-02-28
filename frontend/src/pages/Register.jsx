import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "", role: "user" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSubmitting(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      navigate("/dashboard", { replace: true });
    } catch (apiError) {
      setError(apiError.response?.data?.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="mx-auto max-w-md rounded-xl bg-white p-6 shadow-xl">
      <h1 className="text-2xl font-bold text-slate-900">Register</h1>
      <p className="mt-1 text-sm text-slate-600">Create your account in less than a minute.</p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="name" onChange={handleChange} placeholder="Name" required type="text" value={form.name} />
        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" name="email" onChange={handleChange} placeholder="Email" required type="email" value={form.email} />
        <select className="w-full rounded-xl border border-slate-300 px-4 py-2" name="role" onChange={handleChange} value={form.role}>
          <option value="user">user</option>
          <option value="admin">admin</option>
        </select>
        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" minLength={6} name="password" onChange={handleChange} placeholder="Password" required type="password" value={form.password} />
        <input className="w-full rounded-xl border border-slate-300 px-4 py-2" minLength={6} name="confirmPassword" onChange={handleChange} placeholder="Confirm Password" required type="password" value={form.confirmPassword} />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button className="w-full rounded-xl bg-black px-4 py-2 text-white disabled:opacity-60" disabled={submitting} type="submit">
          {submitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account? <Link className="font-medium text-slate-900 underline" to="/login">Login</Link>
      </p>
    </section>
  );
}

export default Register;
