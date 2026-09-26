import React, { useEffect, useState } from 'react';
import { FaEnvelope, FaLinkedinIn } from 'react-icons/fa';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Card, CardContent } from '../components/ui/Card';
import { fetchAboutus, type Aboutus } from "../lib/aboutus.api";


export default function AboutPage() {

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aboutus, setAboutus] = useState<Aboutus[]>([]);

     useEffect(() => {
    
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
        fetchAboutusDescription();
      }, []);

  return (
    <div className="min-h-screen text-white font-['Kumbh_Sans']">
      <div className="bg-gradient-to-b from-[#35425D] to-[#FFFFFF]">
      <Navbar />
      <div className="w-[90%] max-w-7xl mx-auto">
      <section className="max-w-7xl mx-auto px-4 py-16 text-center font-['Kumbh_Sans']">
        <h1 className="text-3xl sm:text-6xl font-bold mb-12 font-['Kumbh_Sans']">ABOUT THIS WEBSITE</h1>

        {/* Description Section */}
        <div className="mb-16 bg-[#0000007A] backdrop-blur-[29.7px] rounded-xl p-8 font-['Kumbh_Sans']">
          <div className="max-w-6xl mx-auto text-left space-y-5 font-['Kumbh_Sans']">
            <p className="font-['Kumbh_Sans']">{aboutus[0]?.description1}</p>
            <p className="font-['Kumbh_Sans']">{aboutus[0]?.description2}</p>
          </div>
        </div>
      </section>
      </div>
      </div>
      <Footer />
    </div>
  );
}


// Development team with individual email and LinkedIn
// const developmentTeam = [
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
// ];

// // Legal team with individual email and LinkedIn
// const legalTeam = [
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
//   { name: 'Kshitiz Kumar', role: 'Developer', email: '', linkedin: 'https://www.linkedin.com'},
// ];

 {/* Development Team */}
        // <div className="mb-16 bg-gradient-to-r from-[#2075A3] to-[#0C2C3D] rounded-xl p-8">
        //  <h2 className="text-2xl sm:text-5xl font-semibold mb-8">Development Team</h2>

        //   <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-center">
        //     {developmentTeam.map((member, index) => (
        //       <div key={index} className="flex flex-col items-center gap-2">
        //         <div className="w-24 h-24 bg-gray-300 rounded-full" />
        //         <h3 className="text-lg font-medium">{member.name}</h3>
        //         <p className="text-sm opacity-70">{member.role}</p>
        //         <div className="flex gap-4 text-sm opacity-70">
        //           <a href={`mailto:${member.email}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
        //             <FaEnvelope size={18} />
        //           </a>
        //           <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
        //             <FaLinkedinIn size={18} />
        //           </a>
        //         </div>
        //       </div>
        //     ))}
        //   </div>
        // </div>

 {/* Legal Team */}
        // <div className="mb-16 bg-gradient-to-r from-[#20A36F] to-[#0C3D38] rounded-xl p-8">
        //   <h2 className="text-2xl sm:text-5xl font-semibold mb-8">Legal Team</h2>
        //   <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 justify-center">
        //     {legalTeam.map((member, index) => (
        //       <div key={index} className="flex flex-col items-center gap-2">
        //         <div className="w-24 h-24 bg-gray-300 rounded-full" />
        //         <h3 className="text-lg font-medium">{member.name}</h3>
        //         <p className="text-sm opacity-70">{member.role}</p>
        //         <div className="flex gap-4 text-sm opacity-70">
        //           <a href={`mailto:${member.email}`} target="_blank" rel="noopener noreferrer" className="hover:text-white">
        //             <FaEnvelope size={18} />
        //           </a>
        //           <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
        //             <FaLinkedinIn size={18} />
        //           </a>
        //         </div>
        //       </div>
        //     ))}
        //   </div>
        // </div>