import { apiRequest } from "@/lib/api";

export interface CurrentUser {
  email: string;
  role: string;
}

export async function getCurrentUser(): Promise<CurrentUser> {
  const response = await apiRequest("/api/v1/auth/me");

  if (!response.ok) {
    throw new Error("Unable to fetch current user.");
  }

  return response.json();
}