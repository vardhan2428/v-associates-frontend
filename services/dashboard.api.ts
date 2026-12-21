import { apiRequest } from "@/lib/api";
import type { DashboardSummaryResponse } from "@/types/crm";

export async function getDashboardSummary(): Promise<DashboardSummaryResponse> {
  const response = await apiRequest("/api/v1/dashboard");
  if (!response.ok) {
    const error = await response.json().catch(() => null);
    throw new Error(
      error?.message ?? `Request failed with status ${response.status}`
    );
  }
  return response.json() as Promise<DashboardSummaryResponse>;
}
