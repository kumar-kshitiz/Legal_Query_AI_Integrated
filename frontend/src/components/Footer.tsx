import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaLinkedin, FaFacebook, FaInstagram, FaTwitter } from 'react-icons/fa';
import { fetchContact, type Contact } from '../lib/contact.api';
import { fetchSocialLinks } from '../lib/links.api';

export default function Footer() {
  const [contactInfo, setContactInfo] = useState<Contact | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const quickLinks = [
    { label: 'Ask a Query', path: '/ask-query' },
    { label: 'Startup Help', path: '/startup-compliance' },
    // { label: 'Legal Aid', path: '/dispute' },
    { label: 'Dispute Resolution', path: '/dispute-resolution' },
    { label: 'Common Legal Issue', path: '/civil-and-personal-issues' },
    { label: 'Miscellaneous', path: '/miscellaneous-concerns' },
    { label: 'Legal Initiatives', path: '/legal-initiatives' },
    { label: 'About Us', path: '/about' },
  ];

  const legalResources = [
    { label: 'Privacy Policy', path: '/' },
    { label: 'Terms of Service', path: '/' },
    { label: 'Disclaimer', path: '/disclaimer' },
    { label: 'Cookie Policy', path: '/' },
    { label: 'Accessibility', path: '/' },
  ];

  const ICONS = [FaLinkedin, FaFacebook, FaInstagram, FaTwitter];
  const PLATFORM_ORDER = ["LinkedIn", "Facebook", "Instagram", "Twitter"];
  const [links, setLinks] = useState<{ [key: string]: string }>({});

  // Fetch contact data for footer
  useEffect(() => {
    const loadContactData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        console.log('Starting to load contact data for footer...');
        const data = await fetchContact();
        console.log('Contact data loaded successfully:', data);
        setContactInfo(data);
      } catch (error: any) {
        console.error("Failed to load contact data for footer:", error);
        const errorMessage = error.response?.data?.message || error.message || "Failed to load contact information.";
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    const loadLinks = async () => {
      const data = await fetchSocialLinks(); // Returns array of {platform,url}
      
      const urlMap: any = {};
      data.forEach((item: any) => {
        urlMap[item.platform] = item.url;
      });

      setLinks(urlMap);
    };

    loadContactData();
    loadLinks();
  }, []);

  return (
    <footer className="bg-[#212122] text-white font-['Kumbh_Sans'] py-12 px-6">
      <div className="max-w-7xl mx-auto opacity-90 space-y-8">

        {/* Top Section */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-center md:text-left text-sm md:text-base whitespace-normal font-['Kumbh_Sans']">
            Bringing legal clarity to everyone through accessible, professional legal guidance…..
          </p>
          <div className="flex gap-6">
            {ICONS.map((Icon, i) => {
        const platform = PLATFORM_ORDER[i];
        const url = links[platform] || "#";

        return (
          <a
            key={platform}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:scale-110 transition-transform duration-300 ease-in-out"
          >
            <Icon className="w-6 h-6" />
          </a>
        );
      })}
          </div>
        </div>

        {/* Links Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4 font-['Kumbh_Sans']">Quick Links</h4>
            <ul className="space-y-1 font-['Kumbh_Sans']">
              {quickLinks.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    className="hover:text-[#4FC1FF] cursor-pointer transition-all duration-300 ease-in-out font-['Kumbh_Sans']"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Resources */}
          <div>
            <h4 className="font-semibold mb-4 font-['Kumbh_Sans']">Legal Resources</h4>
            <ul className="space-y-1 font-['Kumbh_Sans']">
              {legalResources.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.path}
                    className="hover:text-[#4FC1FF] cursor-pointer transition-all duration-300 ease-in-out font-['Kumbh_Sans']"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info - DYNAMIC SECTION */}
          <div>
            <h4 className="font-semibold mb-4 font-['Kumbh_Sans']">Contact Us</h4>
            {isLoading ? (
              // Loading state for contact info
              <div className="space-y-2 animate-pulse">
                <div className="h-4 bg-gray-600 rounded w-3/4"></div>
                <div className="h-4 bg-gray-600 rounded w-1/2"></div>
                <div className="h-4 bg-gray-600 rounded w-2/3"></div>
              </div>
            ) : error ? (
              // Error state
              <p className="text-red-400 text-sm font-['Kumbh_Sans']">
                Failed to load contact info
              </p>
            ) : contactInfo ? (
              // Success state - dynamic contact data (USING CORRECT FIELD NAMES)
              <div className="space-y-2 font-['Kumbh_Sans']">
                <p>{contactInfo.contactEmail}</p>
                <p>{contactInfo.contactAddress}</p>
                <p>{contactInfo.contactPhone}</p>
                <p>{contactInfo.contactHours}</p>
                <p>© Legal Solutions, India</p>
              </div>
            ) : (
              // Fallback static data
              <div className="space-y-2 font-['Kumbh_Sans']">
                <p>mail@example.com</p>
                <p>+91-1234567890</p>
                <p>© Legal Solutions, India</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </footer>
  );
}