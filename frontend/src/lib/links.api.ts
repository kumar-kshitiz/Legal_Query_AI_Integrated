import api from '../config/api';

export interface SocialLink {
  _id: string;
  platform: string;         
  url: string;  
  createdAt?: string;
  updatedAt?: string;
}


export const fetchSocialLinks = async (): Promise<SocialLink[]> => {
  try {
    
  const response = await api.get<SocialLink[]>('/links');

  return response.data;
  } catch (error) {
    
    console.error("Failed to fetch social links:", error);
    
    
    throw new Error("Failed to fetch social links. Please try again later.");
  }
};

