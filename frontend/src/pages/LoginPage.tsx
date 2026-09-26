import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { useState } from "react";
import { signIn } from "../lib/login.api";

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignin = async () => {
    setError(null);
    setLoading(true);
    try {
      const data = await signIn(email, password);

      if (data.user?.role === "Admin") {
        window.location.href = import.meta.env.VITE_ADMIN_FRONTEND_URL;
        console.log("redirecting to admin page url");
        return;
      }

      navigate("/profile");
    } catch (err: any) {
      setError(err?.message || "Sign in failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignin = () => {
    const backendUrl =
      (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3000/api";
    window.location.href = `${backendUrl}/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#4FC1FF] via-[#FFFFFF] to-[#33405B] flex flex-col font-['Kumbh_Sans']">
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="bg-[#0F1C24E8] rounded-2xl shadow-xl w-full max-w-md p-8">
          <h2 className="text-white text-xl font-semibold mb-6">
            Welcome Back
          </h2>

          {/* Google Sign In */}
          <Button
            onClick={handleGoogleSignin}
            variant="Blue"
            className="w-full text-black font-medium rounded-md py-2.5 mb-6 hover:opacity-90 transition-all duration-200"
          >
            <img
              src="https://www.svgrepo.com/show/355037/google.svg"
              alt="Google"
              className="inline-block w-4 h-4 mr-2"
            />
            Sign in with Google
          </Button>

          {/* Form */}
          <div className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-[#12202A] text-white text-sm placeholder:text-xs placeholder:text-gray-400 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4FC1FF]/60 transition-all duration-200"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full bg-[#12202A] text-white text-sm placeholder:text-xs placeholder:text-gray-400 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4FC1FF]/60 transition-all duration-200"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-400 text-sm mt-3">{error}</p>
          )}

          {/* Sign In Button */}
          <Button
            onClick={handleSignin}
            variant="Blue"
            className="w-full mt-8 py-2.5 transition-all duration-200"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          {/* Footer */}
          <p className="text-gray-400 text-xs text-center mt-4">
            Don’t have an account?{" "}
            <span
              onClick={() => navigate("/signup")}
              className="text-[#4FC1FF] cursor-pointer hover:underline"
            >
              Sign up
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}