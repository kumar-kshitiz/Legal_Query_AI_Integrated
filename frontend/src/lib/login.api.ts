import api from "../config/api";

export interface SigninResponse {
  token?: string;
  success?: boolean;
  message?: string;
  user?: {
    id: string;
    email: string;
    role: "Client" | "Admin";
  };
}

export const signIn = async (email: string, password: string): Promise<SigninResponse> => {
  try {
    const resp = await api.post<SigninResponse>("/auth/signin", { email, password });
    return resp.data;
  } catch (err: unknown) {
    const axiosErr = err as any;
    const message = axiosErr?.response?.data?.message || axiosErr?.message || "Sign in failed";
    throw new Error(message);
  }
};

export const signUp = async (payload: Record<string, any>): Promise<SigninResponse> => {
  try {
    const resp = await api.post<SigninResponse>("/auth/signup", payload);
    return resp.data;
  } catch (err: unknown) {
    const axiosErr = err as any;
    const message = axiosErr?.response?.data?.message || axiosErr?.message || "Sign up failed";
    throw new Error(message);
  }
};