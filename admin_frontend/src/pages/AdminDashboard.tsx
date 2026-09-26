import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react"; // Added icons for mobile toggle

import AdminNavigation from "@/components/admin/AdminNavigation";
import QueryManagement from "@/components/admin/QueryManagement";
import UserManagement from "@/components/admin/UserManagement";
import ContentManagement from "@/components/admin/ContentManagement";
import AnalyticsDashboard from "@/components/admin/AnalyticsDashboard";
import SupportQueries from "@/components/admin/SupportQueries";
import AdminOverview from "@/components/admin/AdminOverview";

import {
  MessageSquare,
  Users,
  FileText,
  BarChart3,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import Home from "@/components/admin/Content/Home/Home";
import AssistancePage from "@/components/admin/Content/Assistance/Assistance";
import FAQs from "@/components/admin/Content/FAQs/Faq";
import AboutSection from "@/components/admin/Content/AboutWebsite/AboutWebsite";
import ContactUs from "@/components/admin/Content/ContactUs/ContactUs";
import SocialLinks from "@/components/admin/Content/SocialLinks/SocialLinks";
import api from "@/config/api";

/* ---------------- Types ---------------- */
export type QueryStatus = "pending" | "in progress" | "answered" | "closed";

export interface IQuery {
  _id: string;
  fullName: string;
  email: string;
  issueCategory: string;
  status: QueryStatus;
  createdAt: string;
}

/* ---------------- Sidebar Content (Internal Helper) ---------------- */
const SidebarContent = ({ onItemClick }: { onItemClick?: () => void }) => {
  const navigate = useNavigate();
  const location = useLocation();

  const items = [
    { label: "Overview", path: "/admin", icon: BarChart3 },
    { label: "Queries", path: "/admin/queries", icon: MessageSquare },
    { label: "Support", path: "/admin/support", icon: MessageSquare },
    { label: "Users", path: "/admin/users", icon: Users },
    { label: "Content", path: "/admin/content", icon: FileText },
    { label: "Analytics", path: "/admin/analytics", icon: BarChart3 },
  ];

  return (
    <>
      <nav className="p-4 space-y-2 flex-1">
        {items.map((item) => {
          const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
          return (
            <Button
              key={item.path}
              variant={isActive ? "secondary" : "ghost"}
              className={`w-full justify-start transition-none ${isActive ? "bg-[#61a4fa]/10 text-[#61a4fa] hover:bg-[#61a4fa]/20" : ""}`}
              onClick={() => {
                navigate(item.path);
                if (onItemClick) onItemClick();
              }}
            >
              <item.icon className="mr-3 h-4 w-4" />
              <span className="font-medium">{item.label}</span>
            </Button>
          );
        })}
      </nav>
      <div className="p-4 border-t text-[10px] text-gray-400 uppercase tracking-widest text-center">
        legalSolutions
      </div>
    </>
  );
};

/* ---------------- Main Component ---------------- */
const AdminDashboard = () => {
  const [recentQueries, setRecentQueries] = useState<IQuery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Mobile state
  const { pathname } = useLocation();

  const [statsData, setStatsData] = useState({
    totalQueries: 0,
    activeUsers: 0,
    casesResolved: 0,
    resolutionRate: "0%",
  });

  useEffect(() => {
    window.scrollTo(0, 0);
    setIsMobileMenuOpen(false); // Close menu on route change
  }, [pathname]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [analyticsRes, queriesRes] = await Promise.all([
          api.get("/analytics"),
          api.get("/queries"),
        ]);

        setStatsData({
          totalQueries: analyticsRes.data.totalQueries,
          activeUsers: analyticsRes.data.activeUsers,
          casesResolved: analyticsRes.data.casesResolved,
          resolutionRate: analyticsRes.data.resolutionRate,
        });

        setRecentQueries(queriesRes.data.slice(0, 5));
        setError(null);
      } catch {
        setError("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { title: "Total Queries", value: statsData.totalQueries, icon: MessageSquare, color: "text-blue-600" },
    { title: "Active Users", value: statsData.activeUsers, icon: Users, color: "text-green-600" },
    { title: "Resolved Cases", value: statsData.casesResolved, icon: FileText, color: "text-purple-600" },
    { title: "Resolution Rate", value: statsData.resolutionRate, icon: BarChart3, color: "text-orange-600" },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <AdminNavigation />

      {/* Mobile Header Toggle */}
      <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b sticky top-16 z-30">
        <span className="font-semibold text-sm text-gray-600">Admin Menu</span>
        <Button variant="outline" size="sm" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </Button>
      </div>

      <div className="flex flex-1 relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 bg-white border-r h-[calc(100vh-64px)] sticky top-16">
          <SidebarContent />
        </aside>

        {/* Mobile Sidebar Overlay */}
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-40 lg:hidden" 
            style={{ top: '64px' }}
            onClick={() => setIsMobileMenuOpen(false)} 
          />
        )}

        {/* Mobile Sidebar Drawer */}
        <aside className={`
          fixed top-16 left-0 z-50 w-64 h-[calc(100vh-64px)] bg-white border-r transition-transform duration-300 ease-in-out lg:hidden flex flex-col
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}>
          <SidebarContent onItemClick={() => setIsMobileMenuOpen(false)} />
        </aside>

        {/* Main content area */}
        <main className="flex-1 w-full overflow-x-hidden">
          <div className="p-4 sm:p-6 lg:p-8 max-w-[1600px] mx-auto">
            <Routes>
              <Route
                index
                element={
                  <AdminOverview
                    loading={loading}
                    error={error}
                    stats={stats}
                    recentQueries={recentQueries}
                  />
                }
              />
              <Route path="queries" element={<QueryManagement />} />
              <Route path="support" element={<SupportQueries />} />
              <Route path="users" element={<UserManagement />} />

              <Route path="content/*" element={<ContentManagement />}>
                <Route index element={<Navigate to="home" replace />} />
                <Route path="home" element={<Home />} />
                <Route path="assistance" element={<AssistancePage />} />
                <Route path="faqs" element={<FAQs />} />
                <Route path="about" element={<AboutSection />} />
                <Route path="contactus" element={<ContactUs />} />
                <Route path="sociallinks" element={<SocialLinks />} />
              </Route>

              <Route path="analytics" element={<AnalyticsDashboard />} />
              <Route path="*" element={<Navigate to="/admin" />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;