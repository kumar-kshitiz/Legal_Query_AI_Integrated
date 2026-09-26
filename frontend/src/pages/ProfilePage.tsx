import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import Footer from "../components/Footer";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { fetchMe, updateProfile } from "../lib/profile.api";
import { FaUser, FaEnvelope, FaPhone, FaEdit, FaSave, FaTimes, FaLock } from "react-icons/fa";
import { ShieldCheck, UserCircle, Phone, Mail, Lock, ChevronRight } from "lucide-react";

const ProfilePage = () => {
  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Password states
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const [isGoogleUser, setIsGoogleUser] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await fetchMe();
        setUserId(String(data._id || data.id || ""));
        setFullName(data.fullName || data.FirstName || "");
        setEmail(data.email || data.Email || "");
        setPhone(data.phone || "");

        // ✅ FIXED Google detection (robust)
        setIsGoogleUser(
          data.authProvider === "google" ||
          data.googleId ||
          data.isGoogleUser
        );

      } catch (err: any) {
        setError(err?.response?.data?.error || err?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!userId) {
      setError("Missing user id");
      return;
    }

    if (newPassword && !currentPassword) {
      setError("Current password is required to set a new one.");
      return;
    }

    setLoading(true);
    try {
      const payload: any = { fullName, phone };

      if (newPassword && newPassword.trim() !== "") {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }

      await updateProfile(userId, payload);

      setEditing(false);
      setCurrentPassword("");
      setNewPassword("");
      setError(null);
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="font-['Kumbh_Sans'] bg-[#F1F5F9] min-h-screen">
      <Layout activeTab="Profile">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="mb-10">
            <h1 className="text-[#1E293B] font-extrabold text-3xl md:text-4xl tracking-tight mb-2">
              Account Settings
            </h1>
            <p className="text-[#64748B] text-sm md:text-base font-medium">
              Manage your personal identity, contact details, and security preferences.
            </p>
          </div>

          <Card className="relative overflow-hidden rounded-[32px] bg-white border border-slate-200 shadow-2xl shadow-slate-200/50 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 z-0 opacity-50" />
            
            <CardContent className="p-8 md:p-12 relative z-10">
              <div className="flex items-center gap-3 mb-10 border-l-4 border-[#242F46] pl-4">
                <h2 className="text-xl font-bold text-[#1E293B]">Personal Information</h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Full Name */}
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    <UserCircle size={14} className="text-[#4FC1FF]" /> Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    readOnly={!editing}
                    className={`w-full border rounded-2xl px-5 py-3.5 text-sm font-medium transition-all outline-none ${
                      editing
                        ? "border-slate-200 focus:border-[#4FC1FF] focus:ring-4 focus:ring-[#4FC1FF]/5 bg-white text-[#1E293B]"
                        : "border-slate-100 bg-slate-50/50 text-slate-500 cursor-default"
                    }`}
                  />
                </div>

                {/* Email */}
                <div className="space-y-2.5">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    <Mail size={14} className="text-[#4FC1FF]" /> Email Address
                  </label>
                  <input
                    type="email"
                    value={email}
                    disabled
                    className="w-full border border-slate-100 bg-slate-50/50 text-slate-400 rounded-2xl px-5 py-3.5 text-sm font-medium cursor-not-allowed"
                  />
                </div>

                {/* Phone */}
                <div className="space-y-2.5 md:col-span-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-[#64748B] uppercase tracking-wider">
                    <Phone size={14} className="text-[#4FC1FF]" /> Contact Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    readOnly={!editing}
                    className={`w-full border rounded-2xl px-5 py-3.5 text-sm font-medium transition-all outline-none ${
                      editing
                        ? "border-slate-200 focus:border-[#4FC1FF] focus:ring-4 focus:ring-[#4FC1FF]/5 bg-white text-[#1E293B]"
                        : "border-slate-100 bg-slate-50/50 text-slate-500 cursor-default"
                    }`}
                  />
                </div>

                {/* Password Section */}
                {!isGoogleUser && (
                  <div className="md:col-span-2 mt-4">
                    <div className="flex items-center gap-3 mb-8 pt-8 border-t border-slate-100">
                       <Lock size={18} className="text-[#64748B]" />
                       <h3 className="text-sm font-extrabold text-[#1E293B] uppercase tracking-tighter">Security & Authentication</h3>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2.5">
                        <label className="text-xs font-bold text-[#64748B] uppercase">Current Password</label>
                        <input
                          type="password"
                          placeholder={editing ? "Required to verify" : "••••••••"}
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          readOnly={!editing}
                          className={`w-full border rounded-2xl px-5 py-3.5 ${
                            editing ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/50"
                          }`}
                        />
                      </div>

                      <div className="space-y-2.5">
                        <label className="text-xs font-bold text-[#64748B] uppercase">New Password</label>
                        <input
                          type="password"
                          placeholder={editing ? "Leave blank to keep current" : "••••••••"}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          readOnly={!editing}
                          className={`w-full border rounded-2xl px-5 py-3.5 ${
                            editing ? "border-slate-200 bg-white" : "border-slate-100 bg-slate-50/50"
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-2xl">
                   <p className="text-red-600 text-xs font-bold">{error}</p>
                </div>
              )}

              <div className="flex gap-4 mt-12 pt-8 border-t">
                {!editing ? (
                  <Button onClick={() => setEditing(true)}>
                    <FaEdit /> Modify Profile
                  </Button>
                ) : (
                  <>
                    <Button onClick={handleSave} disabled={loading}>
                      <FaSave /> {loading ? "Processing..." : "Save Changes"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setEditing(false);
                        setError(null);
                        setCurrentPassword("");
                        setNewPassword("");
                      }}
                    >
                      <FaTimes /> Cancel
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </Layout>
      <Footer />
    </div>
  );
};

export default ProfilePage;