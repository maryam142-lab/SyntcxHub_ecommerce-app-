import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const AdminRoute = () => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return <p className="text-sm text-slate-500">Checking permissions...</p>;
  }

  return isAuthenticated && isAdmin ? <Outlet /> : <Navigate replace to="/" />;
};

export default AdminRoute;
