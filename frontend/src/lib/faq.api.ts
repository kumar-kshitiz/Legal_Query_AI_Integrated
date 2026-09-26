import api from '../config/api';

export interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  status: "published" | "draft" | "review";
  lastUpdated?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface FAQFilters {
  category?: string;
  status?: "published" | "draft" | "review";
  search?: string;
}

export const fetchFAQs = async (filters?: FAQFilters): Promise<FAQ[]> => {
  try {
    const params = new URLSearchParams();
    
    if (filters?.category) {
      params.append('category', filters.category);
    }
    
    if (filters?.status) {
      params.append('status', filters.status);
    }
    
    if (filters?.search) {
      params.append('search', filters.search);
    }

    const queryString = params.toString();
    const url = queryString ? `/faqs?${queryString}` : '/faqs';
    
  const response = await api.get<FAQ[]>(url);

  return response.data;
  } catch (error) {
    console.error("Failed to fetch FAQs:", error);
    throw new Error("Failed to fetch FAQs. Please try again later.");
  }
};

export const fetchFAQById = async (id: string): Promise<FAQ> => {
  try {
  const response = await api.get<FAQ>(`/faqs/${id}`);
  return response.data;
  } catch (error) {
    console.error(`Failed to fetch FAQ with ID ${id}:`, error);
    throw new Error("Failed to fetch FAQ details. Please try again later.");
  }
};