import { apiRequest } from "@/lib/api";
import type { PageResponse, PropertyType } from "@/types/property";
import type {
  CreatePublicRequirementRequest,
  RequirementResponse,
  RequirementStatus,
  UpdateRequirementRequest,
} from "@/types/crm";

const REQUIREMENT_API = "/api/v1/requirements";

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

export async function submitPublicRequirement(
  payload: CreatePublicRequirementRequest
): Promise<RequirementResponse> {
  const response = await fetch(`${getBaseUrl()}${REQUIREMENT_API}/public`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<RequirementResponse>(response);
}

export interface GetRequirementsParams {
  page?: number;
  size?: number;
  search?: string;
  status?: RequirementStatus;
  propertyType?: PropertyType;
}

export async function getRequirements(
  params: GetRequirementsParams = {}
): Promise<PageResponse<RequirementResponse>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 15),
    sort: "createdAt,desc",
  });
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.status) query.set("status", params.status);
  if (params.propertyType) query.set("propertyType", params.propertyType);

  const response = await apiRequest(`${REQUIREMENT_API}?${query.toString()}`);
  return handleResponse<PageResponse<RequirementResponse>>(response);
}

export async function getRequirement(id: string): Promise<RequirementResponse> {
  const response = await apiRequest(`${REQUIREMENT_API}/${id}`);
  return handleResponse<RequirementResponse>(response);
}

export async function updateRequirement(
  id: string,
  payload: UpdateRequirementRequest
): Promise<RequirementResponse> {
  const response = await apiRequest(`${REQUIREMENT_API}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<RequirementResponse>(response);
}

export async function deleteRequirement(id: string): Promise<void> {
  const response = await apiRequest(`${REQUIREMENT_API}/${id}`, {
    method: "DELETE",
  });
  await handleResponse<void>(response);
}
