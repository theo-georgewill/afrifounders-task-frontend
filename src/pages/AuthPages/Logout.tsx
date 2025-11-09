import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useAuth } from "../../context/AuthContext";

const Logout: React.FC = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    // Call logout from AuthContext
    logout();
    // Redirect to login page
    navigate("/signin", { replace: true });
  }, [logout, navigate]);

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <p className="text-gray-600 dark:text-gray-300 text-sm">
        Logging you out...
      </p>
    </div>
  );
};

export default Logout;
