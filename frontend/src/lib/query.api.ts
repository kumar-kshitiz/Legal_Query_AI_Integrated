import api from "../config/api";

export interface QueryConsent {
  guidanceAccepted: boolean;
  termsAccepted: boolean;
  termsVersion: string;
}

export interface QueryItem {
  _id: string;
  fullName: string;
  email: string;
  phone?: string;
  gender:string,
  city: string;
  state: string;
  issueCategory: string;
  subject: string;
  question: string;
  status: "pending" | "in progress" | "answered" | "closed";
  answer?: string;
  consent: QueryConsent;
  createdAt?: string;
  updatedAt?: string;
  // [key: string]: any;
}

export const fetchQueries = async (): Promise<QueryItem[]> => {
  const resp = await api.get<QueryItem[]>(`/queries`);
  return resp.data;
};

export const fetchQuery = async (id: string): Promise<QueryItem> => {
  const resp = await api.get<QueryItem>(`/queries/${id}`);
  return resp.data;
};

export const fetchMyQueries = async (): Promise<QueryItem[]> => {
  const resp = await api.get<QueryItem[]>("/queries/me");
  return resp.data;
};

export const createQuery = async (payload: Partial<QueryItem>): Promise<QueryItem> => {
  const resp = await api.post<QueryItem>(`/queries`, payload);
  return resp.data;
};

export const updateQuery = async (id: string, payload: Partial<QueryItem>): Promise<QueryItem> => {
  const resp = await api.put<QueryItem>(`/queries/${id}`, payload);
  return resp.data;
};

export const answerQuery = async (id: string, answer: string): Promise<QueryItem> => {
  const resp = await api.post<QueryItem>(`/queries/${id}/answer`, { answer });
  return resp.data;
};

export const deleteQuery = async (id: string): Promise<{ success: boolean }> => {
  const resp = await api.delete<{ success: boolean }>(`/queries/${id}`);
  return resp.data;
};

export default { fetchQueries, fetchQuery, createQuery, updateQuery, answerQuery, deleteQuery };