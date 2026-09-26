import { getCurrentUser } from '../lib/auth.api';
// frontend/src/pages/GoogleCallback.tsx
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const GoogleCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    async function finalize() {
      try {
        await getCurrentUser();
        navigate('/profile');
      } catch (err) {
        console.error("Error finalizing Google sign-in:", err);
        navigate("/login");
      }
    }

    finalize();
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-lg font-medium">Signing you in...</h2>
        <p className="text-sm text-muted-foreground mt-2">Please wait while we complete sign in.</p>
      </div>
    </div>
  );
};

export default GoogleCallback;