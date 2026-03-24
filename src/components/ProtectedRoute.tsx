import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getToken } from "../lib/auth";

interface Props {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: Props) => {
  return getToken() ? <>{children}</> : <Navigate to="/" replace />;
};
