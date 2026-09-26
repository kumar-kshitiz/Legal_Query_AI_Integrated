import React, { useState, useEffect } from 'react';
import Navbar from "../components/Navbar";
import Footer from '../components/Footer';
import { Button } from '../components/ui/Button';
import { useNavigate } from "react-router-dom";
import { fetchFAQs, type FAQ } from '../lib/faq.api';
import { fetchAssistances } from '../lib/assistance.api';

export default function CivilDisputePage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [description1,setDescription1] = useState<string[]>([]);
  const [description2,setDescription2] = useState<string[]>([]);
  const navigate = useNavigate();

  // Fetch FAQs from API
  useEffect(() => {
    const fetchCivilFAQs = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch FAQs with category filter for "Common Legal issues"
        const data = await fetchFAQs({
          category: "Civil and Personal Issues",
          status: "published"
        });
        
        setFaqs(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred while loading FAQs');
        console.error('Error fetching FAQs:', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchAssistanceDescription = async() => {
          try{
            setLoading(true);
            setError(null);
    
            const data = await fetchAssistances();
            const filtered = data.filter(item => item.category === "Civil and Personal");
    
            // Extract only description1 from filtered results
            const description1 = filtered.map(item => item.description1);
            const description2 = filtered.map(item => item.description2);
            setDescription1(description1);
            setDescription2(description2);
          }catch(err){
            console.error('Error fetching description:', err);
          }
        }
    

    fetchCivilFAQs();
    fetchAssistanceDescription();
  }, []);

  const handleExploreServices = () => {
    navigate("/", { state: { scrollTo: "assistance" } });
  };

  const scrollToCivil = () => {
    const section = document.getElementById('About_Civil');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleRetry = () => {
    window.location.reload();
  };

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-legal text-white font-['Kumbh_Sans']">
        <Navbar />
        <div className="pt-[60px] flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-white font-['Kumbh_Sans']">Loading FAQs...</p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-legal text-white font-['Kumbh_Sans']">
        <Navbar />
        <div className="pt-[60px] flex justify-center items-center min-h-[50vh]">
          <div className="text-center">
            <p className="text-red-400 mb-4 font-['Kumbh_Sans']">Error loading FAQs: {error}</p>
            <Button
              variant="Explore"
              onClick={handleRetry}
              className="font-['Kumbh_Sans']"
            >
              Try Again
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-legal text-white font-['Kumbh_Sans']">
      <Navbar />
      <div className="pt-[60px]" />

      {/* Hero Section */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-24 xl:px-32 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center mb-10">
        {/* Text Content */}
        <div className="text-center lg:text-left max-w-xl mx-auto lg:mx-0">
          <h1 className="text-[#242F46] text-3xl sm:text-5xl lg:text-[70px] font-bold mb-6 leading-tight font-['Kumbh_Sans'] whitespace-normal lg:whitespace-nowrap">
            Your Rights in Civil <br className="hidden lg:block" /> Disputes Start Here
          </h1>

          <p className="text-[#5A6F81] text-sm sm:text-base md:text-lg lg:text-[22px] mb-10 font-['Kumbh_Sans'] leading-relaxed whitespace-normal lg:whitespace-nowrap">
            Not all legal problems are corporate. Get clarity on personal conflicts 
            <br className="hidden lg:block" /> like property, harassment, or family disputes.
          </p>

          <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-4 font-['Kumbh_Sans'] mb-10">
            <Button
              variant="Sec_LearnMore"
              className="px-12 py-2 text-sm sm:text-base font-['Kumbh_Sans']"
              onClick={scrollToCivil}
            >
              Learn More
            </Button>
            <Button
              variant="Explore"
              className="px-6 py-2 text-sm sm:text-base font-['Kumbh_Sans']"
              onClick={handleExploreServices}
            >
              Explore Services
            </Button>
          </div>
        </div>

        {/* Image */}
        <div className="flex justify-center lg:justify-start">
          <img
            src="pana.png"
            alt="Legal solutions illustration"
            className="max-w-[280px] sm:max-w-[400px] md:max-w-[500px] lg:max-w-[650px] xl:max-w-[750px] w-full h-auto lg:ml-20 xl:ml-30 lg:-mt-15"
          />
        </div>
      </section>

      {/* FAQ Section */}
      <section className="px-4 sm:px-6 md:px-12 lg:px-24 xl:px-32 py-10 font-['Kumbh_Sans']">
        <div className="max-w-5xl mx-auto bg-[#0000007A] backdrop-blur-[29.7px] rounded-xl p-6 md:p-10">
          <h2 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 text-white font-['Kumbh_Sans']">
            Frequently Asked Questions
          </h2>
          
          {faqs.length === 0 ? (
            <div className="text-center py-8 font-['Kumbh_Sans']">
              <p className="text-[#F2F2F2] font-['Kumbh_Sans']">No FAQs available at the moment. Please check back later.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#D3D3D3] font-['Kumbh_Sans']">
              {faqs.map((faq, idx) => (
                <div key={faq._id} className="py-4 font-['Kumbh_Sans']">
                  <button
                    onClick={() => setOpenFAQ(openFAQ === idx ? null : idx)}
                    className="w-full flex justify-between items-center text-left font-semibold text-white text-sm sm:text-base md:text-lg hover:bg-[#ffffff10] transition-colors rounded-lg p-2 font-['Kumbh_Sans']"
                  >
                    <span className="font-['Kumbh_Sans']">{idx + 1}. {faq.question}</span>
                    <span className="ml-4 flex-shrink-0 font-['Kumbh_Sans']">{openFAQ === idx ? "▲" : "▼"}</span>
                  </button>
                  <div 
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      openFAQ === idx ? "max-h-96 mt-2" : "max-h-0"
                    }`}
                  >
                    <p className="text-[#F2F2F2] text-sm sm:text-base leading-relaxed p-2 font-['Kumbh_Sans']">
                      {faq.answer}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Legal Info Section */}
      <section id="About_Civil" className="px-4 sm:px-6 md:px-12 lg:px-24 xl:px-32 pb-16 font-['Kumbh_Sans']">
        <div className="max-w-5xl mx-auto bg-[#0000007A] backdrop-blur-[29.7px] p-6 rounded-xl text-white leading-relaxed space-y-4 font-['Kumbh_Sans']">
          {description1.map((desc, index) => (
              <p key={index} className="font-['Kumbh_Sans']">{desc}</p>
          ))}

          {description2.map((desc2, index2) => (
              <p key={index2} className="font-['Kumbh_Sans']">{desc2}</p>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  );
}