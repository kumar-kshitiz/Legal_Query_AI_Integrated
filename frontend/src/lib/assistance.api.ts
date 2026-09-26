import api from '../config/api';

export interface Assistance {
  _id: string;
  shortDescription: string;
  description1:string,
  description2:string,
  category: string;
  buttonText: string;
  createdAt?: string;
  updatedAt?: string;
}

export const fetchAssistances = async (): Promise<Assistance[]> => {
  try {
    
  const response = await api.get<Assistance[]>('/assistance');

  return response.data;
  } catch (error) {
    
    console.error("Failed to fetch assistance services:", error);
    
    
    throw new Error("Failed to fetch assistance services. Please try again later.");
  }
};

