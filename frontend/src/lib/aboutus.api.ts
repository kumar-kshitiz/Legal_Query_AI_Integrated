import api from '../config/api';

export interface Aboutus {
  _id: string;
  shortDescription: string;         
  description1: string;  
  description2: string;  
  createdAt?: string;
  updatedAt?: string;
}


export const fetchAboutus = async (): Promise<Aboutus[]> => {
  try {
    
  const response = await api.get<Aboutus[]>('/abouts');

  return response.data;
  } catch (error) {
    
    console.error("Failed to fetch aboutus section:", error);
    
    
    throw new Error("Failed to fetch aboutus section. Please try again later.");
  }
};

