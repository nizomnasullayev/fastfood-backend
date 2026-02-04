import { Navigate } from "react-router-dom";
import useContextPro from "../hooks/useContextPro";

interface Props {
  role: string;
  children: React.ReactNode;
}

function ProtectedRoute({ role, children }: Props) {
  const {
    state: { user, isLoading },
  } = useContextPro();

  // Show loader while checking auth
  if (isLoading) return <div>Loading...</div>;

  const roles = Array.isArray(user?.roles) ? user.roles : [];

  if (!user || !roles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;