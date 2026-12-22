import type { ListingPurpose, PropertyType } from "@/types/property";

export type EnquirySource = "PROPERTY" | "CONTACT";
export type EnquiryStatus =
  | "NEW"
  | "CONTACTED"
  | "IN_PROGRESS"
  | "RESOLVED"
  | "CLOSED";

export interface EnquiryResponse {
  id: string;
  propertyId: string | null;
  propertyTitle: string | null;
  name: string;
  email: string | null;
  phone: string;
  subject: string | null;
  message: string;
  source: EnquirySource;
  status: EnquiryStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePublicEnquiryRequest {
  propertyId?: string;
  name: string;
  email?: string;
  phone: string;
  subject?: string;
  message: string;
  source?: EnquirySource;
}

export interface UpdateEnquiryRequest {
  status?: EnquiryStatus;
  notes?: string;
}

export type RequirementStatus = "NEW" | "REVIEWING" | "MATCHED" | "CLOSED";

export interface RequirementResponse {
  id: string;
  name: string;
  email: string | null;
  phone: string;
  propertyType: PropertyType | null;
  listingPurpose: ListingPurpose | null;
  preferredLocation: string | null;
  budgetMin: number | null;
  budgetMax: number | null;
  areaRequirement: string | null;
  message: string | null;
  status: RequirementStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePublicRequirementRequest {
  name: string;
  email?: string;
  phone: string;
  propertyType?: PropertyType;
  listingPurpose?: ListingPurpose;
  preferredLocation?: string;
  budgetMin?: number;
  budgetMax?: number;
  areaRequirement?: string;
  message?: string;
}

export interface UpdateRequirementRequest {
  status?: RequirementStatus;
  notes?: string;
}

export interface DashboardSummaryResponse {
  totalProperties: number;
  availableProperties: number;
  draftProperties: number;
  newEnquiries: number;
  totalEnquiries: number;
  openRequirements: number;
  totalRequirements: number;
  recentEnquiries: EnquiryResponse[];
}

export interface BusinessSettingsResponse {
  businessName: string;
  tagline: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  address: string | null;
  officeHours: string | null;
  aboutText: string | null;
  updatedAt: string;
}

export interface UpdateBusinessSettingsRequest {
  businessName: string;
  tagline?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  address?: string;
  officeHours?: string;
  aboutText?: string;
}
