import api from '../config/api';

export interface HomeContent {
  _id: string;
  heading: string;
  subHeading: string;
  lastUpdated?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const fetchHomeContent = async (): Promise<HomeContent> => {
  try {
    console.log('Fetching home content from /home endpoint...');
  const response = await api.get<HomeContent>('/home');
  console.log('Home API Response:', response.data);
  return response.data;
  } catch (error: any) {
    console.error("Failed to fetch home content:", error);
    console.error("Error details:", error.response?.data);
    throw new Error("Failed to fetch home content. Please try again later.");
  }
};