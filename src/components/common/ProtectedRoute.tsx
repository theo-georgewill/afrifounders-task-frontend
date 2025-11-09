// src/components/common/ProtectedRoute.tsx
import React from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

type ProtectedRouteProps = {
  children: React.ReactNode;
};

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) return <div>Loading...</div>;
  if (!user) {
    navigate("/signin", { replace: true });
    return null;
  }

  return <>{children}</>;
};
