import api from "../config/api";

export interface UserProfile {
  _id?: string;
  id?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  [key: string]: any;
}

export const fetchProfile = async (userId: string): Promise<UserProfile> => {
  const resp = await api.get<UserProfile>(`/user/${userId}`);
  return resp.data;
};

export const fetchMe = async (): Promise<UserProfile> => {
  const resp = await api.get<UserProfile>(`/auth/me`);
  return resp.data;
};

export const updateProfile = async (userId: string, payload: Partial<UserProfile>): Promise<UserProfile> => {
  const resp = await api.patch<UserProfile>(`/user/personal-details`, payload);
  return resp.data;
};

export default { fetchProfile, updateProfile };
