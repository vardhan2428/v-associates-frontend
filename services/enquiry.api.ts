import { apiRequest } from "@/lib/api";
import type { PageResponse } from "@/types/property";
import type {
  CreatePublicEnquiryRequest,
  EnquiryResponse,
  EnquirySource,
  EnquiryStatus,
  UpdateEnquiryRequest,
} from "@/types/crm";

const ENQUIRY_API = "/api/v1/enquiries";

function getBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  return baseUrl;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      error?.message ?? `Request failed with status ${response.status}`
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export async function submitPublicEnquiry(
  payload: CreatePublicEnquiryRequest
): Promise<EnquiryResponse> {
  const response = await fetch(`${getBaseUrl()}${ENQUIRY_API}/public`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<EnquiryResponse>(response);
}

export interface GetEnquiriesParams {
  page?: number;
  size?: number;
  search?: string;
  status?: EnquiryStatus;
  source?: EnquirySource;
}

export async function getEnquiries(
  params: GetEnquiriesParams = {}
): Promise<PageResponse<EnquiryResponse>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 15),
    sort: "createdAt,desc",
  });
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status) query.set("status", params.status);
  if (params.source) query.set("source", params.source);

  const response = await apiRequest(`${ENQUIRY_API}?${query.toString()}`);
  return handleResponse<PageResponse<EnquiryResponse>>(response);
}

export async function getEnquiry(id: string): Promise<EnquiryResponse> {
  const response = await apiRequest(`${ENQUIRY_API}/${id}`);
  return handleResponse<EnquiryResponse>(response);
}

export async function updateEnquiry(
  id: string,
  payload: UpdateEnquiryRequest
): Promise<EnquiryResponse> {
  const response = await apiRequest(`${ENQUIRY_API}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<EnquiryResponse>(response);
}

export async function deleteEnquiry(id: string): Promise<void> {
  const response = await apiRequest(`${ENQUIRY_API}/${id}`, {
    method: "DELETE",
  });
  await handleResponse<void>(response);
}
