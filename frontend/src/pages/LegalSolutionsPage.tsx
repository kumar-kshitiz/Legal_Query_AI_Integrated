import React, { useRef, useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Card, CardContent } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useNavigate, useLocation } from "react-router-dom";
import { FaArrowRight, FaArrowLeft } from "react-icons/fa";
import { fetchAssistances, type Assistance } from "../lib/assistance.api";
import { fetchHomeContent, type HomeContent } from "../lib/home.api";
import { fetchAboutus, type Aboutus } from "../lib/aboutus.api";

const CATEGORIES = [
  {type:"Startup Compliance", route:"/startup-compliance"},
  {type:"Dispute Resolution",route:"/dispute-resolution"},
  {type:"Civil and Personal",route:"/civil-and-personal-issues"},
  {type:"Miscellaneous Concerns",route:"/miscellaneous-concerns"},
  {type:"Legal Initiatives",route:"/legal-initiatives"},
];

export default function LegalSolutionsPage() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  // State for storing fetched assistance data and loading status
  const [assistanceItems, setAssistanceItems] = useState<Assistance[]>([]);
  const [homeContent, setHomeContent] = useState<HomeContent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [homeLoading, setHomeLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [homeError, setHomeError] = useState<string | null>(null);
  // const [aboutus, setAboutus] = useState<Aboutus | null>(null);
  const [aboutus, setAboutus] = useState<Aboutus[]>([]);

  // Fetch assistance data when the component mounts
  useEffect(() => {
    const loadAssistanceData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchAssistances();
        setAssistanceItems(data);
      } catch (error) {
        console.error("Failed to load assistance data:", error);
        setError("Failed to load services. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    const loadHomeContent = async () => {
      try {
        setHomeLoading(true);
        setHomeError(null);
        console.log('Starting to load home content...');
        const data = await fetchHomeContent();
        console.log('Home content loaded successfully:', data);
        setHomeContent(data);
      } catch (error: any) {
        console.error("Failed to load home content:", error);
        const errorMessage = error.response?.data?.message || error.message || "Failed to load content.";
        setHomeError(errorMessage);
      } finally {
        setHomeLoading(false);
      }
    };

    const fetchAboutusDescription = async() => {
      try{
        setIsLoading(true);
        setError(null);
            
        const data = await fetchAboutus();
        console.log(data);
        setAboutus(data);
      }catch(err){
        console.error('Error fetching description:', err);
      }
    }

    loadAssistanceData();
    loadHomeContent();
    fetchAboutusDescription();
  }, []);

  const scrollToAssistance = () => {
    const section = document.getElementById("assistance");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: -320,
        behavior: "smooth",
      });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: 320,
        behavior: "smooth",
      });
    }
  };

  // Effect to handle scrolling when navigating from another page
  useEffect(() => {
    const scrollTarget =
      location.state?.scrollTo || location.hash.replace("#", "");
    if (scrollTarget === "assistance") {
      const section = document.getElementById("assistance");
      if (section) {
        section.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [location]);

  const handleRetry = () => {
    const loadAssistanceData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await fetchAssistances();
        setAssistanceItems(data);
      } catch (error) {
        console.error("Failed to load assistance data:", error);
        setError("Failed to load services. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    };

    loadAssistanceData();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#4FC1FF] via-[#FFFFFF] to-[#33405B] font-['Kumbh_Sans']">
      <Navbar />
      <div className="max-w-7xl mx-auto">
        {/* Hero Section - DYNAMIC */}
        <section className="max-w-7xl mx-auto px-4 py-20 font-['Kumbh_Sans']">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 text-left">
              {homeLoading ? (
                // Loading state for hero section
                <div className="animate-pulse">
                  <div className="h-16 bg-gray-300 rounded mb-10 w-3/4"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2 w-full"></div>
                  <div className="h-4 bg-gray-300 rounded mb-2 w-5/6"></div>
                  <div className="h-4 bg-gray-300 rounded mb-12 w-4/6"></div>
                  <div className="flex flex-nowrap gap-4">
                    <div className="w-40 h-14 bg-gray-300 rounded"></div>
                    <div className="w-40 h-14 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ) : homeError ? (
                // Error state - fallback to static content
                <>
                  <h1 className="text-[#242F46] font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-10">
                    Bringing Legal Clarity to Everyone
                  </h1>
                  <p className="text-[#242F46] opacity-50 text-base md:text-lg mb-12">
                    Professional legal guidance, startup compliance support, and
                    accessible justice for all. Get expert help navigating India's
                    legal landscape with confidence.
                  </p>
                  <div className="flex flex-nowrap gap-4">
                    <Button
                      variant="solid"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={() => navigate("/ask-query")}
                    >
                      Ask a Query
                    </Button>
                    <Button
                      variant="outline"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={scrollToAssistance}
                    >
                      Explore Services
                    </Button>
                  </div>
                </>
              ) : homeContent ? (
                // Success state - dynamic content (USING CORRECT FIELD NAMES)
                <>
                  <h1 className="text-[#242F46] font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-10">
                    {homeContent?.heading?.length > 45 
                     ?homeContent?.heading.slice(0,45)
                     :homeContent?.heading}
                  </h1>
                  <p className="text-[#242F46] opacity-50 text-base md:text-lg mb-12">
                    {homeContent?.subHeading?.length > 200
                     ?homeContent?.subHeading.slice(0,200)
                     :homeContent?.subHeading}
                  </p>
                  <div className="flex flex-nowrap gap-4">
                    <Button
                      variant="solid"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={() => navigate("/ask-query")}
                    >
                      Ask a Query
                    </Button>
                    <Button
                      variant="outline"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={scrollToAssistance}
                    >
                      Explore Services
                    </Button>
                  </div>
                </>
              ) : (
                // Fallback state
                <>
                  <h1 className="text-[#242F46] font-bold text-4xl md:text-5xl lg:text-6xl leading-tight mb-10">
                    Bringing Legal Clarity to Everyone
                  </h1>
                  <p className="text-[#242F46] opacity-50 text-base md:text-lg mb-12">
                    Professional legal guidance, startup compliance support, and
                    accessible justice for all. Get expert help navigating India's
                    legal landscape with confidence.
                  </p>
                  <div className="flex flex-nowrap gap-4">
                    <Button
                      variant="solid"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={() => navigate("/ask-query")}
                    >
                      Ask a Query
                    </Button>
                    <Button
                      variant="outline"
                      className="w-40 sm:w-44 h-14 text-base flex-shrink-0 font-['Kumbh_Sans']"
                      onClick={scrollToAssistance}
                    >
                      Explore Services
                    </Button>
                  </div>
                </>
              )}
            </div>
            <div className="flex-1">
              {/* Image remains static as your model doesn't have image field */}
              <img
                src="Home1.png"
                alt="Legal solutions illustration"
                className="w-full h-auto rounded-lg shadow-xl"
              />
            </div>
          </div>
        </section>

        {/* Our Assistance Section */}
        <section id="assistance" className="font-['Kumbh_Sans'] max-w-7xl mx-auto px-4 py-20">
          <h2 className="text text-3xl md:text-5xl font-bold mb-12 font-['Kumbh_Sans']">
            Our Assistance
          </h2>
          <div className="relative">
            <button
              onClick={scrollLeft}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-[#FFFFFFD9] text-[#0A1632] p-3 rounded-full shadow-lg hidden md:flex items-center justify-center hover:scale-105 transition-transform duration-200"
              aria-label="Scroll left"
            >
              <FaArrowLeft className="w-6 h-6" />
            </button>

            <div
              ref={scrollRef}
              className="overflow-x-auto scroll-smooth snap-x snap-mandatory flex gap-6 w-full pb-2"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {isLoading ? (
                // Loading State - Skeleton Loaders
                <div className="w-full flex gap-6">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="shrink-0 snap-start">
                      <Card className="w-80 md:w-96 h-auto rounded-[27px] bg-gradient-to-b from-[rgba(0,157,247,0.60)] to-[rgba(0,33,52,0.79)] shadow-[0_4px_15.7px_rgba(0,0,0,0.25)] animate-pulse">
                        <CardContent className="p-6 font-['Kumbh_Sans'] font-semibold">
                          <div className="h-12 bg-blue-300 rounded mb-4 opacity-50"></div>
                          <div className="space-y-2 mb-6">
                            <div className="h-4 bg-blue-200 rounded opacity-50"></div>
                            <div className="h-4 bg-blue-200 rounded opacity-50 w-3/4"></div>
                          </div>
                          <div className="h-12 bg-blue-400 rounded opacity-50"></div>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              ) : error ? (
                // Error State
                <div className="w-full flex justify-center items-center py-12">
                  <div className="text-center max-w-md">
                    <p className="text-white text-lg mb-4 bg-red-500 bg-opacity-50 rounded-lg p-4 font-['Kumbh_Sans']">
                      {error}
                    </p>
                    <Button
                      variant="solid"
                      onClick={handleRetry}
                      className="w-40 h-12 text-base font-['Kumbh_Sans']"
                    >
                      Try Again
                    </Button>
                  </div>
                </div>
              ) : assistanceItems.length > 0 ? (
                // Success State - Render assistance items
                assistanceItems.map((item) => (
                  <div key={item._id} className="shrink-0 snap-start">
                    <Card className="w-80 md:w-96 h-auto rounded-[27px] bg-gradient-to-b from-[rgba(0,157,247,0.60)] to-[rgba(0,33,52,0.79)] shadow-[0_4px_15.7px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_25px_rgba(0,0,0,0.35)] transition-all duration-300">
                      <CardContent className="p-6 font-['Kumbh_Sans'] font-semibold">
                        <h3 className="font-semibold text-white text-xl md:text-2xl lg:text-5xl mb-4 leading-none font-['Kumbh_Sans']">
                          {item.category}
                        </h3>
                        <p className="font-normal text-white opacity-75 text-sm md:text-base mb-6 line-clamp-3 font-['Kumbh_Sans']">
                          {item.shortDescription}
                        </p>
                        <Button
                          variant="secondary"
                          className="w-full text-white text-sm md:text-base py-3 hover:bg-blue-700 transition-colors duration-200 line-clamp-1 font-['Kumbh_Sans']"
                          onClick={() => {
                                    const category = CATEGORIES.find((c) => c.type === item.category);
                                    if (category) navigate(category.route);
                          }}
                        >
                          {item.buttonText || "Learn More"}
                        </Button>
                      </CardContent>
                      
                    </Card>
                  </div>
                ))
              ) : (
                // Empty State
                <div className="w-full flex justify-center items-center py-12">
                  <div className="text-center max-w-md">
                    <p className="text-white text-lg bg-blue-500 bg-opacity-50 rounded-lg p-6 font-['Kumbh_Sans']">
                      No assistance services available at the moment. Please
                      check back later.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={scrollRight}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-[#FFFFFFD9] text-[#0A1632] p-3 rounded-full shadow-lg hidden md:flex items-center justify-center hover:scale-105 transition-transform duration-200"
              aria-label="Scroll right"
            >
              <FaArrowRight className="w-6 h-6" />
            </button>
          </div>

          {/* Mobile Scroll Buttons */}
          <div className="flex justify-center mt-6 md:hidden">
            <div className="flex gap-4">
              <button
                onClick={scrollLeft}
                className="bg-[#FFFFFFD9] text-[#0A1632] p-3 rounded-full shadow-lg flex items-center justify-center"
                aria-label="Scroll left"
              >
                <FaArrowLeft className="w-5 h-5" />
              </button>
              <button
                onClick={scrollRight}
                className="bg-[#FFFFFFD9] text-[#0A1632] p-3 rounded-full shadow-lg flex items-center justify-center"
                aria-label="Scroll right"
              >
                <FaArrowRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section className="max-w-7xl mx-auto px-4 py-12 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10 items-start md:items-center">
            {/* Left Content */}
            <div className="flex flex-col gap-4 md:gap-12 font-['Kumbh_Sans'] text-left">
              <h2
                className="text-black md:text-white text-2xl sm:text-3xl md:text-5xl font-bold font-['Kumbh_Sans']"
                style={{ textShadow: "0 4px 14.2px rgba(0, 0, 0, 0.25)" }}
              >
                About Our Platform
              </h2>
              <p className="text-black md:text-white md:opacity-70 text-base sm:text-lg md:text-[20px] leading-relaxed font-['Kumbh_Sans']">
                {aboutus[0]?.shortDescription}
              </p>
              <div className="flex items-center gap-2 md:gap-3">
                <Button
                  variant="third"
                  className="w-32 sm:w-36 md:w-40 h-10 md:h-12 text-sm md:text-base font-['Kumbh_Sans']"
                  style={{ textShadow: "0 4px 14.2px rgba(0, 0, 0, 0.25)" }}
                  onClick={() => navigate("/about")}
                >
                  Learn More
                </Button>
                <span className="text-lg md:text-xl text-black md:text-white">
                  →
                </span>
              </div>
            </div>

            {/* Right Image */}
            <div className="flex items-center justify-center mt-6 md:mt-0">
              <img
                src="Home2.png"
                alt="About our legal platform"
                className="w-full max-w-sm sm:max-w-md md:max-w-full h-auto rounded-lg shadow-xl object-cover"
              />
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
}