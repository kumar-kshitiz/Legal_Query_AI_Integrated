import React, { useState } from 'react';
import Navbar from "../components/Navbar";
import Footer from '../components/Footer';

type DisclaimerProps = {
  isModal?: boolean;
  onAccept?: () => void; 
};

export default function Disclaimer({ isModal = false, onAccept }: DisclaimerProps) {
  const [checked, setChecked] = useState(false);

  const disclaimerItems = [
    "Advisory Nature: All responses provided on this website are for informational and educational purposes only and should not be considered as professional legal advice.",
    "No Lawyer–Client Relationship: Using this website does not create any attorney–client or consultant–client relationship.",
    "Independent Verification: Users are advised to consult a qualified professional or authority before taking any action based on the information provided here.",
    "No Liability: The website and its contributors are not liable for any direct, indirect, incidental, or consequential damages arising from the use of the information.",
    "Accuracy Not Guaranteed: While efforts are made to keep the information accurate and updated, we do not guarantee completeness, reliability, or applicability in every case.",
    "User Responsibility: Any reliance placed on responses is strictly at the user’s own risk.",
    "Third–Party Links: If the website contains references or links to external sources, we are not responsible for their content or accuracy."
  ];

  // only for modal
  const handleAccept = () => {
    if (checked) {
      onAccept && onAccept();
    } else {
      alert("Please check the box before continuing.");
    }
  };

  if (isModal) {
    // Modal version (no navbar/footer)
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 font-['Kumbh_Sans']">
        <div className="bg-[#4F5A71] text-white rounded-lg shadow-2xl w-full max-w-3xl sm:max-w-4xl md:max-w-5xl border border-gray-600 overflow-y-auto max-h-[90vh] scrollbar-hide font-['Kumbh_Sans']">
          <div className="bg-white text-gray-900 px-2 rounded-t-lg border-b border-gray-300 font-['Kumbh_Sans']">
            <h1 className="text-[14px] sm:text-sm font-semibold font-['Kumbh_Sans']">Disclaimer</h1>
          </div>
          <div className="p-4 sm:p-6 md:p-8 font-['Kumbh_Sans']">
            <h2 className="text-xl sm:text-3xl font-semibold mb-4 font-['Kumbh_Sans']">Terms of Use & Disclaimer</h2>
            <ul className="list-disc list-outside pl-5 space-y-2 text-xs sm:text-sm md:text-base leading-relaxed font-['Kumbh_Sans']">
              {disclaimerItems.map((item, idx) => <li key={idx} className="font-['Kumbh_Sans']">{item}</li>)}
            </ul>

            <div className="mt-6 flex items-start sm:items-center font-['Kumbh_Sans']">
              <input
                type="checkbox"
                id="understand"
                checked={checked}
                onChange={(e) => setChecked(e.target.checked)}
                className="mr-2 mt-1 sm:mt-0"
              />
              <label htmlFor="understand" className="text-xs sm:text-sm md:text-base font-['Kumbh_Sans']">
                I understand this is just advice, not official legal guidance — and I’m okay to continue.
              </label>
            </div>

            <div className="flex justify-end font-['Kumbh_Sans']">
              <button
                onClick={handleAccept}
                className="mt-6 bg-[#242F46B8] hover:bg-[#1A2235] text-white font-bold px-4 sm:px-6 py-2 rounded shadow-md transition text-xs sm:text-sm md:text-base font-['Kumbh_Sans']"
              >
                Agree & Continue
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Page version (with navbar and footer)
  return (
    <div  className="min-h-screen bg-gradient-to-b from-[#4FC1FF] via-[#FFFFFF] to-[#33405B] font-['Kumbh_Sans']">
      <Navbar />
    <div className="min-h-screen px-6 py-12 font-['Kumbh_Sans'] flex flex-col">

      <div className="flex-grow font-['Kumbh_Sans']">
        <div className="max-w-4xl mx-auto bg-[#0000007A] backdrop-blur-[29.7px] text-white rounded-xl p-6 md:p-10 font-['Kumbh_Sans']">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 text-white font-['Kumbh_Sans']">Terms of Use & Disclaimer</h1>
          <ul className="list-disc pl-6 space-y-3 text-md leading-relaxed font-['Kumbh_Sans']">
            {disclaimerItems.map((item, idx) => <li key={idx} className="font-['Kumbh_Sans']">{item}</li>)}
          </ul>
        </div>
      </div>
    </div>
      <Footer />
    </div>
  );
}