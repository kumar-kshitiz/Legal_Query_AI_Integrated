import api from '../config/api';

export interface Contact {
  _id: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactHours: string;
  additionalInfo?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const fetchContact = async (): Promise<Contact> => {
  try {
    console.log('Fetching contact data from /contactus endpoint...');
  const response = await api.get<Contact>('/contactus');
  console.log('Contact API Response:', response.data);
  return response.data;
  } catch (error: any) {
    console.error("Failed to fetch contact information:", error);
    console.error("Error details:", error.response?.data);
    throw new Error("Failed to fetch contact information. Please try again later.");
  }
};