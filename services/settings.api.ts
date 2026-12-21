import { apiRequest } from "@/lib/api";
import type {
  BusinessSettingsResponse,
  UpdateBusinessSettingsRequest,
} from "@/types/crm";

const SETTINGS_API = "/api/v1/settings";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      error?.message ?? `Request failed with status ${response.status}`
    );
  }
  return response.json() as Promise<T>;
}

export async function getPublicSettings(): Promise<BusinessSettingsResponse> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  const response = await fetch(`${baseUrl}${SETTINGS_API}/public`, {
    cache: "no-store",
  });
  return handleResponse<BusinessSettingsResponse>(response);
}

export async function getSettings(): Promise<BusinessSettingsResponse> {
  const response = await apiRequest(SETTINGS_API);
  return handleResponse<BusinessSettingsResponse>(response);
}

export async function updateSettings(
  payload: UpdateBusinessSettingsRequest
): Promise<BusinessSettingsResponse> {
  const response = await apiRequest(SETTINGS_API, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<BusinessSettingsResponse>(response);
}
