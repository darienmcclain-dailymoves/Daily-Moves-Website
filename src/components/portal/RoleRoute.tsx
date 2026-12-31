import { Navigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import type { AppRole } from "@/types/portal";

interface RoleRouteProps {
  children: React.ReactNode;
  allowedRoles: AppRole[];
}

/**
 * Wrapper component that redirects to dashboard if user doesn't have required role.
 * Used for route-level protection within the portal.
 */
export function RoleRoute({ children, allowedRoles }: RoleRouteProps) {
  const { role } = useAuth();

  // If user doesn't have required role, redirect to dashboard
  if (role && !allowedRoles.includes(role)) {
    return <Navigate to="/portal" replace />;
  }

  return <>{children}</>;
}
