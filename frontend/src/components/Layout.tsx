import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  FaUser,
  FaHome,
  FaClipboardList,
  FaInfoCircle,
  FaBars,
  FaTimes,
  FaSignOutAlt,
  FaSearch,
} from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { logout } from "../lib/auth.api";
import { useAuth } from "../hooks/useAuth";
import hashSeed from "../config/avatar";
import { fetchMyQueries } from "../lib/query.api";
import { fetchSearchResults, type SearchResult } from "../lib/search.api"; // Added Search API
import type { QueryItem } from "../lib/query.api";

interface LayoutProps {
  children: React.ReactNode;
  activeTab?: string;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarSeed, setAvatarSeed] = useState<string>("");
  
  // Search States
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading, isAuthenticated } = useAuth();

  const getActiveTab = useCallback(() => {
    const path = location.pathname;
    if (path === "/") return "Home Page";
    if (path.startsWith("/UserQuery")) return "Responses";
    if (path.startsWith("/profile")) return "Profile";
    if (path.startsWith("/about")) return "About";
    return "";
  }, [location.pathname]);

  useEffect(() => {
    if (user?.email) {
      hashSeed(user.email).then(setAvatarSeed);
    }
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      window.location.replace("/login");
    }
  };

  const handleSearch = async (query: string) => {
    setSearchText(query);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    try {
      setSearchError(null);
      const data = await fetchSearchResults(query);
      setResults(data);
    } catch (err: any) {
      setSearchError(err.message || "Search failed");
    }
  };

  const handleResponsesNavigation = async () => {
    try {
      const queries: QueryItem[] = await fetchMyQueries();
      const activeQuery = queries.find((q) => q.status !== "closed");
      if (activeQuery) {
        navigate(`/UserQuery?queryId=${activeQuery._id}`);
      } else {
        navigate("/UserQuery");
      }
    } catch {
      navigate("/UserQuery");
    } finally {
      setMenuOpen(false);
    }
  };

  const menuItems = [
    { name: "Home Page", icon: <FaHome />, path: "/" },
    { name: "Responses", icon: <FaClipboardList />, path: "/UserQuery", isDynamic: true },
    { name: "Profile", icon: <FaUser />, path: "/profile" },
    { name: "About", icon: <FaInfoCircle />, path: "/about" },
  ];

  const activeTab = getActiveTab();

  return (
    <div className="min-h-screen font-['Kumbh_Sans'] flex flex-col bg-[#F4F7FA] text-[#242F46] relative overflow-x-hidden">
      
      {/* BRAND TOP GLOW */}
      <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-[#4FC1FF]/20 to-transparent pointer-events-none z-0" />

      {/* Header */}
      <header className="w-full flex justify-between items-center px-6 sm:px-12 py-5 bg-white/70 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <Link to="/" className="text-2xl font-bold text-[#242F46] hover:text-[#4FC1FF] transition-all tracking-tight">
          Legal<span className="text-[#4FC1FF]">Solution</span>
        </Link>
        <button
          className="md:hidden text-2xl text-[#242F46] p-2 hover:bg-gray-100 rounded-lg transition-colors"
          onClick={() => setMenuOpen(true)}
        >
          <FaBars />
        </button>
      </header>

      {/* Main Section */}
      <div className="flex flex-grow flex-col md:flex-row mt-8 mb-12 px-4 sm:px-6 lg:px-12 gap-8 relative z-10">
        
        {/* Sidebar (Desktop) */}
        <aside className="w-full md:w-72 hidden md:flex flex-col shrink-0">
          <div className="bg-white border border-gray-100 rounded-[27px] p-6 shadow-[0_10px_30px_rgba(0,0,0,0.04)] flex flex-col h-fit sticky top-28">
            <div className="flex items-center space-x-4 mb-10 p-3 bg-gray-50 rounded-2xl border border-gray-100">
              <div className="w-10 h-10 rounded-full border border-[#4FC1FF]/30 bg-white shadow-sm overflow-hidden flex items-center justify-center">
                {avatarSeed ? (
                   <img src={`https://api.dicebear.com/7.x/identicon/svg?seed=${avatarSeed}`} alt="profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gray-200 animate-pulse" />
                )}
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-[#242F46] text-sm truncate w-32">
                  {loading ? "Loading..." : user?.fullName || "Guest User"}
                </span>
                <span className="text-[10px] text-[#4FC1FF] font-bold uppercase tracking-widest">Inquirer</span>
              </div>
            </div>

            <nav className="flex flex-col w-full space-y-2">
              {menuItems.map((item) => {
                const isActive = activeTab === item.name;
                const baseClasses = `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 font-bold text-sm w-full text-left ${
                  isActive ? "bg-[#242F46] text-white shadow-lg" : "text-gray-500 hover:bg-gray-50 hover:text-[#242F46]"
                }`;

                return item.isDynamic ? (
                  <button key={item.name} onClick={handleResponsesNavigation} className={baseClasses}>
                    <span className={isActive ? "text-[#4FC1FF]" : "text-gray-400"}>{item.icon}</span>
                    <span>{item.name}</span>
                  </button>
                ) : (
                  <Link key={item.name} to={item.path} className={baseClasses}>
                    <span className={isActive ? "text-[#4FC1FF]" : "text-gray-400"}>{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                );
              })}
            </nav>

            <button onClick={handleLogout} className="mt-8 flex items-center gap-4 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all font-bold text-sm">
              <FaSignOutAlt />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Page Content Area */}
        <main className="flex-grow w-full max-w-full">
          {children}
        </main>
      </div>

      {/* --- MATCHED MOBILE DRAWER --- */}
      <div
        className={`fixed top-0 right-0 h-full w-[85%] sm:w-[60%] 
        bg-gradient-to-b from-[#1a5f83] to-[#081e29] 
        shadow-2xl text-white z-[100] transform transition-transform duration-300 font-['Kumbh_Sans'] ${
          menuOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <span className="font-bold text-lg tracking-tight">Legal<span className="text-[#4FC1FF]">Solutions</span></span>
          <FaTimes className="w-6 h-6 text-white cursor-pointer" onClick={() => setMenuOpen(false)} />
        </div>

        <div className="flex flex-col gap-4 p-6">
          
          {/* Mobile Search - Matches Navbar logic */}
          <div className="relative w-full mb-4">
            <div className="flex items-center bg-white/10 rounded-xl px-4 py-3 backdrop-blur-md border border-white/10 focus-within:border-[#4FC1FF]/50 transition-all">
              <FaSearch className="text-white/70 mr-3" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search topics..."
                className="bg-transparent outline-none text-white placeholder-white/40 w-full text-sm"
              />
            </div>
            
            {/* Search Results Dropdown */}
            {searchText.trim() && (
              <div className="absolute left-0 top-full mt-2 w-full max-h-60 overflow-y-auto bg-[#426f85] border border-white/10 backdrop-blur-xl text-white rounded-xl shadow-2xl z-[110]">
                {results.length > 0 ? (
                  results.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        setResults([]);
                        setSearchText("");
                        setMenuOpen(false);
                        navigate(item.route);
                      }}
                      className="px-4 py-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-none transition duration-200 text-sm font-medium"
                    >
                      {item.title}
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-3 text-sm text-white/50 italic">No results found</div>
                )}
              </div>
            )}
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-2">
            {menuItems.map((item) => {
              const isActive = activeTab === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    if (item.isDynamic) {
                      handleResponsesNavigation();
                    } else {
                      navigate(item.path);
                      setMenuOpen(false);
                    }
                  }}
                  className={`w-full py-3 px-4 rounded-xl text-md font-bold transition-all flex items-center gap-4 ${
                    isActive ? 'bg-white/20 border border-white/20 text-[#4FC1FF]' : 'hover:bg-white/5 text-white/80'
                  }`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Button - Matches Navbar "Go to Profile" Style */}
          <button
            onClick={handleLogout}
            className="mt-6 w-full py-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 font-bold flex items-center justify-center gap-3 active:scale-95 transition-transform"
          >
            <FaSignOutAlt className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[90] md:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}
    </div>
  );
};

export default Layout;