import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/Button";
import { useState } from "react";
import { signUp } from "../lib/login.api";

export default function SignupPage() {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignup = async () => {
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const payload = { fullName, email, phone, password };
      await signUp(payload);
      navigate("/profile");
    } catch (err: any) {
      setError(err?.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = () => {
    const backendUrl =
      (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:3000/api";
    window.location.href = `${backendUrl}/auth/google`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#4FC1FF] via-[#FFFFFF] to-[#33405B] flex flex-col font-['Kumbh_Sans']">
      <Navbar />

      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="bg-[#1E2A35] rounded-2xl shadow-xl w-full max-w-md p-8">
          <h2 className="text-white text-xl font-semibold mb-6">
            Create account
          </h2>

          {/* Google Signup */}
          <Button
            onClick={handleGoogleSignup}
            variant="Blue"
            className="w-full text-black font-medium rounded-md py-2.5 mb-6 hover:opacity-90 transition-all duration-200"
          >
            <img
              src="https://www.svgrepo.com/show/355037/google.svg"
              alt="Google"
              className="inline-block w-4 h-4 mr-2"
            />
            Continue with Google
          </Button>

          {/* Form */}
          <div className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Full name
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your full name"
                className="w-full bg-[#12202A] text-white text-sm placeholder:text-xs placeholder:text-gray-400 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4FC1FF]/60 transition-all duration-200"
              />
            </div>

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

            {/* Phone */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Optional phone number"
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

            {/* Confirm Password */}
            <div>
              <label className="block text-sm text-gray-300 mb-1">
                Confirm Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Enter your password again"
                className="w-full bg-[#12202A] text-white text-sm placeholder:text-xs placeholder:text-gray-400 rounded-md px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4FC1FF]/60 transition-all duration-200"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-red-400 text-sm mt-3">{error}</p>
          )}

          {/* Submit */}
          <Button
            onClick={handleSignup}
            variant="Blue"
            className="w-full mt-6 py-2.5 transition-all duration-200"
            disabled={loading}
          >
            {loading ? "Signing up..." : "Sign Up"}
          </Button>

          {/* Footer */}
          <p className="text-gray-400 text-xs text-center mt-4">
            Already have an account?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-[#4FC1FF] cursor-pointer hover:underline"
            >
              Sign in
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}