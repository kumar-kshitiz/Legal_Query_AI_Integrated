import React, { useState, useRef, useEffect } from 'react';
import { FaSearch, FaBars, FaUserCircle, FaTimes } from 'react-icons/fa';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from "../hooks/useAuth";
import { fetchSearchResults, type SearchResult } from '../lib/search.api';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // Close dropdown when clicking outside (Desktop only logic)
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // If mobile menu is open, we don't want to run the "click outside" logic 
      // for the Help dropdown, as it interferes with the mobile accordion.
      if (menuOpen) return;

      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setHelpOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]); // Added menuOpen as dependency

  const links = [
    { label: 'Home', path: '/' },
    { label: 'Help' },
    { label: 'Ask a Query', path: '/ask-query' },
    { label: 'About Us', path: '/about' },
  ];

  const helpDropdown = [
    { label: 'Startup Compliance', path: '/startup-compliance' },
    { label: 'Dispute Resolution', path: '/dispute-resolution' },
    { label: 'Civil and Personal Issues', path: '/civil-and-personal-issues' },
    { label: 'Miscellaneous', path: '/miscellaneous-concerns' },
    { label: 'Legal Initiatives', path: '/legal-initiatives' },
  ];

  const { isAuthenticated, loading } = useAuth();

  const handleProfileClick = () => {
    if (loading) return;
    setMenuOpen(false);
    navigate(isAuthenticated ? "/profile" : "/login");
  };

  const handleSearch = async (query: string) => {
    setSearchText(query);
    if (!query.trim()) {
      setResults([]);
      return;
    }
    try {
      setError(null);
      const data = await fetchSearchResults(query);
      setResults(data);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
    }
  };

  const renderSearchResults = (isMobile = false) => {
    if (!searchText.trim()) return null;
    return (
      <div className={`absolute left-0 top-full mt-2 w-full min-w-[250px] max-h-60 overflow-y-auto 
        bg-[#426f85] border border-white/10 backdrop-blur-xl text-white rounded-xl shadow-2xl z-[1000] custom-scroll
        ${isMobile ? 'relative top-0 mt-2 w-full mb-4' : ''}`}>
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
              className="px-4 py-3 hover:bg-white/10 cursor-pointer border-b border-white/5 last:border-none transition duration-200"
            >
              <div className="text-sm font-medium">{item.title}</div>
            </div>
          ))
        ) : (
          <div className="px-4 py-3 text-sm text-white/50 italic">No results found</div>
        )}
      </div>
    );
  };

  return (
    <nav className="w-full bg-transparent py-6 px-6 flex items-center justify-between font-['Kumbh_Sans'] z-50 relative">
      
      {/* Logo */}
      <Link to="/" className="text-white font-bold text-xl md:text-2xl whitespace-nowrap">
        Legal Solutions
      </Link>

      {/* Desktop Links */}
      <div className="hidden lg:flex items-center justify-center bg-black/25 backdrop-blur-[58.9px] rounded-full px-20 py-1 gap-12 text-white text-base relative">
        {links.map((link, index) => {
          const isActive = location.pathname === link.path;
          const isHelp = link.label === 'Help';

          return isHelp ? (
            <div className="relative" key={index} ref={dropdownRef}>
              <button
                onClick={() => setHelpOpen((prev) => !prev)}
                className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm transition-all duration-200 
                  ${location.pathname.startsWith('/help') || helpOpen ? 'bg-white/10 font-semibold' : 'hover:bg-white/10'}`}
              >
                {link.label}
                <svg xmlns="http://www.w3.org/2000/svg" className={`w-4 h-4 transition-transform ${helpOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <div className={`absolute left-0 mt-2 w-56 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 shadow-xl transition-all duration-200 ${helpOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"}`}>
                {helpDropdown.map((item, i) => (
                  <Link key={i} to={item.path} onClick={() => setHelpOpen(false)} className="block px-4 py-2.5 text-sm text-white/90 hover:bg-white/10">
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : (
            <Link key={index} to={link.path ?? '/'} className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-sm transition-all duration-200 ${isActive ? 'bg-white/10 font-semibold' : 'hover:bg-white/10'}`}>
              {link.label}
            </Link>
          );
        })}
      </div>

      {/* Desktop Controls */}
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-6">
          <div className="relative flex items-center bg-white/10 rounded-full px-3 py-1 backdrop-blur-md">
            <FaSearch className="text-white/70 mr-2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search..."
              className="bg-transparent outline-none text-white placeholder-white/50 w-32 focus:w-48 transition-all duration-300"
            />
            {renderSearchResults(false)}
          </div>

          <button onClick={handleProfileClick} className="p-2 rounded-full backdrop-blur-md bg-white/10 border border-white/20 hover:bg-white/20 transition-all">
            <FaUserCircle className="w-6 h-6 text-white" />
          </button>
        </div>

        <div className="md:hidden">
          <FaBars className="w-6 h-6 text-white cursor-pointer" onClick={() => setMenuOpen(true)} />
        </div>
      </div>

      {/* Mobile Drawer */}
      <div className={`fixed top-0 right-0 h-full w-[85%] sm:w-[60%] bg-gradient-to-b from-[#1a5f83] to-[#081e29] shadow-2xl text-white z-[100] transform transition-transform duration-300 ${menuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        <div className="flex justify-between items-center p-6 border-b border-white/10">
          <span className="font-bold text-lg">LegalSolutions</span>
          <FaTimes className="w-6 h-6 text-white cursor-pointer" onClick={() => setMenuOpen(false)} />
        </div>

        <div className="flex flex-col gap-4 p-6 overflow-y-auto h-[calc(100%-80px)]">
          
          {/* Mobile Search */}
          <div className="relative w-full">
            <div className="flex items-center bg-white/10 rounded-xl px-4 py-3 backdrop-blur-md border border-white/10">
              <FaSearch className="text-white/70 mr-3" />
              <input
                type="text"
                value={searchText}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search legal topics..."
                className="bg-transparent outline-none text-white placeholder-white/40 w-full text-sm"
              />
            </div>
            {renderSearchResults(true)}
          </div>

          {/* Links Accordion */}
          {links.map((link, index) => {
            const isActive = location.pathname === link.path;
            const isHelp = link.label === 'Help';

            return isHelp ? (
              <div key={index} className="w-full">
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // Stop bubbling
                    setHelpOpen(!helpOpen);
                  }}
                  className="w-full text-left py-3 px-4 rounded-xl text-md flex items-center justify-between bg-white/5 hover:bg-white/10 transition-all"
                >
                  <span className="font-medium">{link.label}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 transition-transform duration-300 ${helpOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <div className={`grid transition-all duration-300 ease-in-out ${helpOpen ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}>
                  <div className="overflow-hidden">
                    <div className="flex flex-col gap-1 ml-4 border-l border-white/10 pl-4 pb-2">
                      {helpDropdown.map((item, i) => (
                        <Link 
                          key={i} 
                          to={item.path} 
                          onClick={() => {
                            setMenuOpen(false);
                            setHelpOpen(false);
                          }} 
                          className="py-2 text-sm text-white/70 hover:text-white"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <Link
                key={index}
                to={link.path ?? '/'}
                onClick={() => setMenuOpen(false)}
                className={`w-full py-3 px-4 rounded-xl text-md font-medium transition-all ${isActive ? 'bg-white/20 border border-white/20' : 'hover:bg-white/5'}`}
              >
                {link.label}
              </Link>
            );
          })}

          <button
            onClick={handleProfileClick}
            className="mt-4 w-full py-4 rounded-2xl bg-[#4FC1FF] text-[#081e29] font-bold flex items-center justify-center gap-3 shadow-lg active:scale-95 transition-transform"
          >
            <FaUserCircle className="w-6 h-6" />
            {isAuthenticated ? "Go to Profile" : "Login / Register"}
          </button>
        </div>
      </div>
    </nav>
  );
}