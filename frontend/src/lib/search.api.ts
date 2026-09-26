import api from '../config/api';

export interface SearchResult {
  id: string;
  title: string;
  type: "faq" | "assistance";
  route: string;
}

export const fetchSearchResults = async (query: string): Promise<SearchResult[]> => {
  try {
    if (!query.trim()) return []; // optional safeguard

    const response = await api.get<SearchResult[]>('/search', {
      params: { query }
    });

    return response.data;
  } catch (error) {
    console.error("Search failed:", error);
    throw new Error("Search failed. Please try again later.");
  }
};
