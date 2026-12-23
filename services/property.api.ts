import { CreateDraftPropertyRequest, ListingPurpose, PageResponse, PropertyImageResponse, PropertyResponse, PropertyStatus, PropertySummary, PropertyType, UpdateAgriculturalLandDetailsRequest, UpdateApartmentDetailsRequest, UpdateBasicPropertyRequest, UpdateCommercialLandDetailsRequest, UpdateCommercialPropertyDetailsRequest, UpdateIndependentHouseDetailsRequest, UpdateOwnerDetailsRequest, UpdatePropertyLocationRequest, UpdateResidentialPlotDetailsRequest, UpdateVillaDetailsRequest } from "@/types/property";
import { apiRequest } from "../lib/api";

const PROPERTY_API = "/api/v1/properties";

export interface GetPropertiesParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
  propertyType?: PropertyType;
  propertyTypes?: PropertyType[];
  status?: PropertyStatus;
  district?: string;
  listingPurpose?: ListingPurpose;
  featured?: boolean;
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => null);

    throw new Error(
      error?.message ?? `Request failed with status ${response.status}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

// Create property draft
export async function createPropertyDraft(payload: CreateDraftPropertyRequest) {
  const response = await apiRequest(PROPERTY_API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  return handleResponse<PropertyResponse>(response);
}

// Get property by ID
export async function getProperty(propertyId: string) {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}`,
    {
      method: "GET",
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update basic details
export async function updateBasicDetails(
  propertyId: string,
  payload: UpdateBasicPropertyRequest
) {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/basic-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update owner details
export async function updateOwnerDetails(
  propertyId: string,
  payload: UpdateOwnerDetailsRequest
) {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/owner`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update location
export async function updatePropertyLocation(
  propertyId: string,
  payload: UpdatePropertyLocationRequest
) {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/location`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Upload property image
export async function uploadPropertyImage(
  propertyId: string,
  file: File
): Promise<void> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/images`,
    {
      method: "POST",
      body: formData,
    }
  );

  await handleResponse<void>(response);
}

// Get property images
export async function getPropertyImages(
  propertyId: string
): Promise<PropertyImageResponse[]> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/images`,
    { method: "GET" }
  );

  return handleResponse<PropertyImageResponse[]>(response);
}

// Delete property image
export async function deletePropertyImage(
  propertyId: string,
  imageId: string
): Promise<void> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/images/${imageId}`,
    { method: "DELETE" }
  );

  await handleResponse<void>(response);
}

// Set propertyt primary image
export async function setPrimaryPropertyImage(
  propertyId: string,
  imageId: string
): Promise<void> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/images/${imageId}/primary`,
    { method: "PATCH" }
  );

  await handleResponse<void>(response);
}

// Update residential plot details
export async function updateResidentialPlotDetails(
  propertyId: string,
  payload: UpdateResidentialPlotDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/residential-plot-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update agricultural land details
export async function updateAgriculturalLandDetails(
  propertyId: string,
  payload: UpdateAgriculturalLandDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/agricultural-land-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update apartment details
export async function updateApartmentDetails(
  propertyId: string,
  payload: UpdateApartmentDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/apartment-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update independent house details
export async function updateIndependentHouseDetails(
  propertyId: string,
  payload: UpdateIndependentHouseDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/independent-house-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update villa details
export async function updateVillaDetails(
  propertyId: string,
  payload: UpdateVillaDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/villa-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update commercial property details
export async function updateCommercialPropertyDetails(
  propertyId: string,
  payload: UpdateCommercialPropertyDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/commercial-property-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}

// Update commercial land details
export async function updateCommercialLandDetails(
  propertyId: string,
  payload: UpdateCommercialLandDetailsRequest
): Promise<PropertyResponse> {
  const response = await apiRequest(
    `${PROPERTY_API}/${propertyId}/commercial-land-details`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return handleResponse<PropertyResponse>(response);
}


export async function getAllProperties(
  params: GetPropertiesParams = {}
): Promise<PageResponse<PropertySummary>> {
  const query = new URLSearchParams();

  query.set("page", String(params.page ?? 0));
  query.set("size", String(params.size ?? 10));
  query.set("sort", params.sort ?? "createdAt,desc");

  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  if (params.propertyType) {
    query.set("propertyType", params.propertyType);
  }

  if (params.propertyTypes?.length) {
    params.propertyTypes.forEach((t) => query.append("propertyTypes", t));
  }

  if (params.status) {
    query.set("status", params.status);
  }

  if (params.district?.trim()) {
    query.set("district", params.district.trim());
  }

  if (params.listingPurpose) {
    query.set("listingPurpose", params.listingPurpose);
  }

  if (params.featured !== undefined) {
    query.set("featured", String(params.featured));
  }

  const response = await apiRequest(
    `/api/v1/properties?${query.toString()}`
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Failed to fetch properties.");
  }

  return response.json() as Promise<PageResponse<PropertySummary>>;
}

export async function updatePropertyStatus(
  propertyId: string,
  status: PropertyStatus
): Promise<PropertyResponse> {
  const response = await apiRequest(`${PROPERTY_API}/${propertyId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  return handleResponse<PropertyResponse>(response);
}

export async function updatePropertyFeatured(
  propertyId: string,
  featured: boolean
): Promise<PropertyResponse> {
  const response = await apiRequest(`${PROPERTY_API}/${propertyId}/featured`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ featured }),
  });
  return handleResponse<PropertyResponse>(response);
}

export async function deleteProperty(propertyId: string): Promise<void> {
  const response = await apiRequest(`${PROPERTY_API}/${propertyId}`, {
    method: "DELETE",
  });
  await handleResponse<void>(response);
}

/** Fetch the public, summary-only catalogue without requiring an admin session. */
export async function getPublicProperties(
  params: Pick<GetPropertiesParams, "page" | "size" | "sort" | "search" | "propertyType" | "propertyTypes" | "district" | "listingPurpose" | "featured"> = {}
): Promise<PageResponse<PropertySummary>> {
  const query = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 12),
    sort: params.sort ?? "createdAt,desc",
  });
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.district?.trim()) query.set("district", params.district.trim());
  if (params.propertyType) query.set("propertyType", params.propertyType);
  if (params.propertyTypes?.length) {
    params.propertyTypes.forEach((t) => query.append("propertyTypes", t));
  }
  if (params.listingPurpose) query.set("listingPurpose", params.listingPurpose);
  if (params.featured !== undefined) query.set("featured", String(params.featured));
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  const response = await fetch(`${baseUrl}/api/v1/properties/public?${query}`, { cache: "no-store" });
  if (!response.ok) throw new Error("Unable to load properties.");
  return response.json() as Promise<PageResponse<PropertySummary>>;
}

export async function getPublicProperty(propertyId: string): Promise<PropertyResponse | null> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!baseUrl) throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  const response = await fetch(`${baseUrl}/api/v1/properties/public/${encodeURIComponent(propertyId)}`, { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Unable to load property details.");
  return response.json() as Promise<PropertyResponse>;
}
