import React, { useState, useEffect } from 'react';
import Navbar from "../components/Navbar";
import Footer from '../components/Footer';
import PopularQueries from "../components/PopularQuery";
import { Button } from '../components/ui/Button';
import { useNavigate } from "react-router-dom";
import { createQuery } from '../lib/query.api'; // Make sure this path is correct

const INPUT_STYLES = "w-full px-4 py-2 bg-[#D9D9D900] border border-[#63666C] rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400 text-white placeholder-gray-400 font-['Kumbh_Sans']";

export default function LegalQueryPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const initialFormData = {
    fullName: '',
    email: '',
    phone: '',
    // location: '',
    age:'',
    gender:'',
    city:'',
    state:'',
    issueCategory: '',
    subject: '',
    question: '',
    status:'',
    answer:'',
    // anonymous: false,
    guidanceAccepted: false,
    termsAccepted: false,
  };
  const [formData, setFormData] = useState(initialFormData);

  const handleExploreServices = () => {
    navigate("/", { state: { scrollTo: "assistance" } });
  };

  const scrollToQuery = () => {
    const section = document.getElementById('About_Query');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' && 'checked' in e.target
        ? (e.target as HTMLInputElement).checked
        : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName || 
        !formData.email || 
        !formData.gender ||
        !formData.age ||
        !formData.city ||
        !formData.state ||
        !formData.issueCategory || 
        !formData.subject ||
        !formData.question) {
        alert("Please fill in all required fields: Full Name, Email, Category...");
        return;
    }

    if (!formData.termsAccepted || !formData.guidanceAccepted) {
      alert("Agreement Required: You must agree to the terms and guidance.");
      return;
    }

    setIsSubmitting(true);

    const queryData = {
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone || '0',
      age:Number(formData.age),
      gender:formData.gender,
      city: formData.city,
      state: formData.state,
      issueCategory: formData.issueCategory,
      subject: formData.subject,
      question: formData.question,
      consent: {
        guidanceAccepted: formData.guidanceAccepted,
        termsAccepted: formData.termsAccepted,
        termsVersion: "v1.0",
      },
    };

    try {
      await createQuery(queryData);
      alert("Success! Your query has been submitted.");
      setFormData(initialFormData);
    } catch (error: any) {
      alert(`Submission Failed: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-legal text-white font-['Kumbh_Sans']">
      <Navbar />
      <div className="pt-[80px]" />

      <section className="px-4 sm:px-6 md:px-12 lg:px-24 xl:px-32 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 items-center lg:-translate-y-16 font-['Kumbh_Sans']">
        {/* Your Hero Section JSX remains unchanged */}
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left mx-auto lg:mx-0">
          <h1 className="text-[#242F46] text-3xl sm:text-5xl lg:text-[70px] font-bold mb-6 leading-tight font-['Kumbh_Sans'] whitespace-normal lg:whitespace-nowrap">
            Need Legal Guidance?
          </h1>
          <p className="text-[#5A6F81] text-sm sm:text-base md:text-lg lg:text-[22px] mb-6 sm:mb-8 font-['Kumbh_Sans'] leading-relaxed whitespace-normal lg:whitespace-nowrap">
            Legal doubts shouldn't keep you up at night. Tell us your concern, and 
            <span className="hidden lg:inline"><br /></span>
            we'll help you make informed, empowered decisions — quickly and 
            <span className="hidden lg:inline"><br /></span>
            confidentially.
          </p>
          <div className="flex flex-row justify-center lg:justify-start gap-3 sm:gap-4 font-['Kumbh_Sans']">
            <Button variant="LearnMore" className="px-10 sm:px-12 py-2 text-sm sm:text-base font-['Kumbh_Sans']" onClick={scrollToQuery}>
              Learn More
            </Button>
            <Button variant="Explore" className="px-6 py-2 text-sm sm:text-base font-['Kumbh_Sans']" onClick={handleExploreServices}>
              Explore Services
            </Button>
          </div>
        </div>
        <div className="flex justify-center lg:justify-end mx-auto lg:mx-0 mt-6 sm:mt-0 lg:translate-x-2 lg:translate-y-20">
          <img src="Query.png" alt="Legal Query Illustration" className="w-[70%] sm:w-[80%] lg:w-[70%] xl:w-[65%]" />
        </div>
      </section>
      
      <section id="About_Query" className="px-4 sm:px-6 md:px-12 lg:px-24 xl:px-32 py-10 -translate-y-10 font-['Kumbh_Sans']">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-10 items-start justify-center font-['Kumbh_Sans']">
          <form onSubmit={handleSubmit} className="bg-[#000000B8] backdrop-blur-[29.7px] p-6 rounded-xl w-full max-w-2xl space-y-4 font-['Kumbh_Sans']">
            {/* All other form fields remain unchanged */}
            <div className="font-['Kumbh_Sans']">
              <h2 className="text-2xl md:text-3xl font-bold mb-1 font-['Kumbh_Sans']">Submit your Legal Query</h2>
              <p className="text-gray-400 text-sm font-['Kumbh_Sans']">Please complete the form below to help us understand your legal concern in detail.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-['Kumbh_Sans']">
              <div>
                <label className="text-sm font-['Kumbh_Sans']">Full Name</label>
                <input name="fullName" type="text" value={formData.fullName} onChange={handleChange} className={INPUT_STYLES} />
              </div>
              <div>
                <label className="text-sm font-['Kumbh_Sans']">Email</label>
                <input name="email" type="email" value={formData.email} onChange={handleChange} className={INPUT_STYLES} />
              </div>
              <div>
                <label className="text-sm font-['Kumbh_Sans']">Phone (Optional)</label>
                <input name="phone" type="tel" value={formData.phone} onChange={handleChange} className={INPUT_STYLES} />
              </div>
              <div>
                <label className="text-sm font-['Kumbh_Sans']">Gender</label>
                  <select name="gender" value={formData.gender} onChange={handleChange} className={INPUT_STYLES}>
                    <option value="" className = "text-black font-['Kumbh_Sans']" >Select Gender</option>
                    <option value="male" className = "text-black font-['Kumbh_Sans']">Male</option>
                    <option value="female" className = "text-black font-['Kumbh_Sans']">Female</option>
                    <option value="others" className = "text-black font-['Kumbh_Sans']">Others</option>
                  </select>
              </div>
              
              <div>
                <label className="text-sm font-['Kumbh_Sans']">Age</label>
                  <input
                    name="age"
                    type="number"
                    min={0}
                    max={120}
                    step={1}
                    value={formData.age}
                    onChange={handleChange}
                    className={`${INPUT_STYLES} pr-2 font-['Kumbh_Sans']`}
                  />
              </div>

              <div>
                <label className="text-sm font-['Kumbh_Sans']">City</label>
                <input name="city" type="text" value={formData.city} onChange={handleChange} className={INPUT_STYLES} />
              </div>
              
            </div>

            <div>
                <label className="text-sm font-['Kumbh_Sans']">State</label>
                <input name="state" type="text" value={formData.state} onChange={handleChange} className={INPUT_STYLES} />
            </div>

            <div>
              <label className="text-sm font-['Kumbh_Sans']">Category</label>
              <select name="issueCategory" value={formData.issueCategory} onChange={handleChange} className={INPUT_STYLES}>
                {/* 👇 FIX: The 'value' attributes are now aligned with your backend schema */}
                <option value="" className = "text-black font-['Kumbh_Sans']" >Select a Category</option>
                <option value="Civil and Personal Issues" className = "text-black font-['Kumbh_Sans']">Civil and Personal Issues</option>
                <option value="startup compliance" className = "text-black font-['Kumbh_Sans']">Startup Compliance</option>
                <option value="ADR" className = "text-black font-['Kumbh_Sans']">Dispute Resolution</option>
                <option value="property dispute" className = "text-black font-['Kumbh_Sans']">Property Dispute</option>
                <option value="miscellaneous concerns" className = "text-black font-['Kumbh_Sans']">Miscellaneous Concerns</option>
              </select>
            </div>

            <div>
              <label className="text-sm font-['Kumbh_Sans']">Subject / Title</label>
              <input name="subject" type="text" placeholder="Briefly describe your problem" value={formData.subject} onChange={handleChange} className={INPUT_STYLES} />
            </div>
            <div>
              <label className="text-sm font-['Kumbh_Sans']">Details</label>
              <textarea name="question" placeholder="Describe your query in detail" value={formData.question} onChange={handleChange} className={`${INPUT_STYLES} h-28 font-['Kumbh_Sans']`} />
            </div>


            <div className="text-sm text-gray-300 space-y-2 font-['Kumbh_Sans']">
              <label className="flex items-start gap-2 font-['Kumbh_Sans']">
                <input name="guidanceAccepted" type="checkbox" checked={formData.guidanceAccepted} onChange={handleChange} />
                <span className="font-['Kumbh_Sans']">I understand this is for general guidance only and not formal legal advice.</span>
              </label>
              <label className="flex items-start gap-2 font-['Kumbh_Sans']">
                <input name="termsAccepted" type="checkbox" checked={formData.termsAccepted} onChange={handleChange} />
                <span className="font-['Kumbh_Sans']">I agree to the terms and conditions and privacy policy.</span>
              </label>
            </div>
            <div className="p-[2px] font-['Kumbh_Sans']">
              <Button variant = "Post_query" type="submit" className="w-full py-3 flex-shrink-0 font-['Kumbh_Sans']" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting...' : 'Post Query'}
              </Button>
            </div>
          </form>

          <aside className="w-full lg:w-[300px] space-y-6 font-['Kumbh_Sans']">
            <PopularQueries />
          </aside>
        </div>
      </section>

      <Footer />
    </div>
  );
}