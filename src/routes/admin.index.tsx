import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/admin/")({
  component: () => <Navigate to="/admin/dashboard" replace />,
});
