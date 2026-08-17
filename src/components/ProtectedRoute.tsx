import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import AppLayout from "./AppLayout";

export default function ProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <AppLayout>{children}</AppLayout>;
}