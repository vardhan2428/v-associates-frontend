export type PropertyType =
  | "RESIDENTIAL_PLOT"
  | "AGRICULTURAL_LAND"
  | "APARTMENT"
  | "INDEPENDENT_HOUSE"
  | "VILLA"
  | "COMMERCIAL_PROPERTY"
  | "COMMERCIAL_LAND";

export type ListingPurpose = "SALE" | "RENT" | "LEASE";

export type AreaUnit =
  | "SQ_YARDS"
  | "SQ_FEET"
  | "SQ_METERS"
  | "ACRES"
  | "CENTS";

export type PropertyFacing =
  | "NORTH"
  | "SOUTH"
  | "EAST"
  | "WEST"
  | "NORTH_EAST"
  | "NORTH_WEST"
  | "SOUTH_EAST"
  | "SOUTH_WEST";

export type FurnishingStatus =
  | "FURNISHED"
  | "SEMI_FURNISHED"
  | "UNFURNISHED";

export type ConstructionStatus =
  | "READY_TO_MOVE"
  | "UNDER_CONSTRUCTION";

export type PropertyStatus =
  | "DRAFT"
  | "AVAILABLE"
  | "UNDER_NEGOTIATION"
  | "SOLD"
  | "RENTED"
  | "LEASED"
  | "INACTIVE"
  | "PUBLISHED";

export interface CreateDraftPropertyRequest {
  propertyType: PropertyType;
}

export interface UpdateBasicPropertyRequest {
  title?: string | null;
  description?: string | null;
  listingPurpose?: ListingPurpose | null;
  expectedPrice?: number | null;
  priceNegotiable?: boolean | null;
}

export interface UpdateOwnerDetailsRequest {
  ownerName?: string | null;
  contactNumber?: string | null;
  additionalDetails?: string | null;
}

export interface OwnerDetailsResponse {
  id: string;
  ownerName: string | null;
  contactNumber: string | null;
  additionalDetails: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdatePropertyLocationRequest {
  village?: string | null;
  mandal?: string | null;
  district?: string | null;
  state?: string | null;
  pincode?: string | null;
  longitude?: number | null;
  latitude?: number | null;
  remark?: string | null;
  mapEmbedUrl?: string | null;
}

export interface PropertyLocationResponse {
  village: string | null;
  mandal: string | null;
  district: string | null;
  state: string | null;
  pincode: string | null;
  longitude: number | null;
  latitude: number | null;
  remark: string | null;
  mapEmbedUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateResidentialPlotDetailsRequest {
  plotNumber?: string | null;
  layoutName?: string | null;
  plotArea?: number | null;
  areaUnit?: AreaUnit | null;
  plotFacing?: PropertyFacing | null;
  roadWidthFeet?: number | null;
  cornerPlot?: boolean | null;
  approvalType?: string | null;
  approvalNumber?: string | null;
  boundaryDetails?: string | null;
  remarks?: string | null;
}

export interface ResidentialPlotDetailsResponse {
  plotNumber: string | null;
  layoutName: string | null;
  plotArea: number | null;
  areaUnit: AreaUnit | null;
  plotFacing: PropertyFacing | null;
  roadWidthFeet: number | null;
  cornerPlot: boolean | null;
  approvalType: string | null;
  approvalNumber: string | null;
  boundaryDetails: string | null;
  remarks: string | null;
}

export interface UpdateAgriculturalLandDetailsRequest {
  surveyNumber?: string | null;
  subdivisionNumber?: string | null;
  landArea?: number | null;
  areaUnit?: AreaUnit | null;
  landType?: string | null;
  soilType?: string | null;
  waterSource?: string | null;
  roadAccess?: boolean | null;
  roadWidthFeet?: number | null;
  fencingAvailable?: boolean | null;
  cultivationDetails?: string | null;
  remarks?: string | null;
}

export interface AgriculturalLandDetailsResponse {
  surveyNumber: string | null;
  subdivisionNumber: string | null;
  landArea: number | null;
  areaUnit: AreaUnit | null;
  landType: string | null;
  soilType: string | null;
  waterSource: string | null;
  roadAccess: boolean | null;
  roadWidthFeet: number | null;
  fencingAvailable: boolean | null;
  cultivationDetails: string | null;
  remarks: string | null;
}

export interface UpdateApartmentDetailsRequest {
  apartmentName?: string | null;
  flatNumber?: string | null;
  floorNumber?: number | null;
  totalFloors?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  balconies?: number | null;
  builtUpArea?: number | null;
  carpetArea?: number | null;
  areaUnit?: AreaUnit | null;
  furnishingStatus?: FurnishingStatus | null;
  parkingAvailable?: boolean | null;
  parkingDetails?: string | null;
  liftAvailable?: boolean | null;
  amenities?: string | null;
  ageOfPropertyYears?: number | null;
  remarks?: string | null;
}

export interface ApartmentDetailsResponse {
  apartmentName: string | null;
  flatNumber: string | null;
  floorNumber: number | null;
  totalFloors: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  balconies: number | null;
  builtUpArea: number | null;
  carpetArea: number | null;
  areaUnit: AreaUnit | null;
  furnishingStatus: FurnishingStatus | null;
  parkingAvailable: boolean | null;
  parkingDetails: string | null;
  liftAvailable: boolean | null;
  amenities: string | null;
  ageOfPropertyYears: number | null;
  remarks: string | null;
}

export interface UpdateIndependentHouseDetailsRequest {
  houseName?: string | null;
  houseNumber?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  floors?: number | null;
  builtUpArea?: number | null;
  plotArea?: number | null;
  areaUnit?: AreaUnit | null;
  facing?: PropertyFacing | null;
  furnishingStatus?: FurnishingStatus | null;
  parkingAvailable?: boolean | null;
  parkingDetails?: string | null;
  balconyAvailable?: boolean | null;
  gardenAvailable?: boolean | null;
  waterSource?: string | null;
  ageOfPropertyYears?: number | null;
  constructionStatus?: ConstructionStatus | null;
  amenities?: string | null;
  remarks?: string | null;
}

export interface IndependentHouseDetailsResponse {
  houseName: string | null;
  houseNumber: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floors: number | null;
  builtUpArea: number | null;
  plotArea: number | null;
  areaUnit: AreaUnit | null;
  facing: PropertyFacing | null;
  furnishingStatus: FurnishingStatus | null;
  parkingAvailable: boolean | null;
  parkingDetails: string | null;
  balconyAvailable: boolean | null;
  gardenAvailable: boolean | null;
  waterSource: string | null;
  ageOfPropertyYears: number | null;
  constructionStatus: ConstructionStatus | null;
  amenities: string | null;
  remarks: string | null;
}

export interface UpdateVillaDetailsRequest {
  villaName?: string | null;
  villaNumber?: string | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  floors?: number | null;
  builtUpArea?: number | null;
  plotArea?: number | null;
  areaUnit?: AreaUnit | null;
  facing?: PropertyFacing | null;
  furnishingStatus?: FurnishingStatus | null;
  parkingAvailable?: boolean | null;
  parkingDetails?: string | null;
  privateGarden?: boolean | null;
  privatePool?: boolean | null;
  terraceAvailable?: boolean | null;
  clubhouseAccess?: boolean | null;
  gatedCommunity?: boolean | null;
  waterSource?: string | null;
  ageOfPropertyYears?: number | null;
  constructionStatus?: ConstructionStatus | null;
  amenities?: string | null;
  remarks?: string | null;
}

export interface VillaDetailsResponse {
  villaName: string | null;
  villaNumber: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  floors: number | null;
  builtUpArea: number | null;
  plotArea: number | null;
  areaUnit: AreaUnit | null;
  facing: PropertyFacing | null;
  furnishingStatus: FurnishingStatus | null;
  parkingAvailable: boolean | null;
  parkingDetails: string | null;
  privateGarden: boolean | null;
  privatePool: boolean | null;
  terraceAvailable: boolean | null;
  clubhouseAccess: boolean | null;
  gatedCommunity: boolean | null;
  waterSource: string | null;
  ageOfPropertyYears: number | null;
  constructionStatus: ConstructionStatus | null;
  amenities: string | null;
  remarks: string | null;
}

export interface UpdateCommercialPropertyDetailsRequest {
  commercialPropertyName?: string | null;
  propertyCategory?: string | null;
  unitNumber?: string | null;
  floorNumber?: number | null;
  totalFloors?: number | null;
  builtUpArea?: number | null;
  carpetArea?: number | null;
  areaUnit?: AreaUnit | null;
  furnishingStatus?: FurnishingStatus | null;
  parkingAvailable?: boolean | null;
  parkingDetails?: string | null;
  liftAvailable?: boolean | null;
  washroomAvailable?: boolean | null;
  powerBackup?: boolean | null;
  roadFacing?: boolean | null;
  suitableFor?: string | null;
  ageOfPropertyYears?: number | null;
  constructionStatus?: ConstructionStatus | null;
  amenities?: string | null;
  remarks?: string | null;
}

export interface CommercialPropertyDetailsResponse {
  commercialPropertyName: string | null;
  propertyCategory: string | null;
  unitNumber: string | null;
  floorNumber: number | null;
  totalFloors: number | null;
  builtUpArea: number | null;
  carpetArea: number | null;
  areaUnit: AreaUnit | null;
  furnishingStatus: FurnishingStatus | null;
  parkingAvailable: boolean | null;
  parkingDetails: string | null;
  liftAvailable: boolean | null;
  washroomAvailable: boolean | null;
  powerBackup: boolean | null;
  roadFacing: boolean | null;
  suitableFor: string | null;
  ageOfPropertyYears: number | null;
  constructionStatus: ConstructionStatus | null;
  amenities: string | null;
  remarks: string | null;
}

export interface UpdateCommercialLandDetailsRequest {
  surveyNumber?: string | null;
  subdivisionNumber?: string | null;
  landArea?: number | null;
  areaUnit?: AreaUnit | null;
  landCategory?: string | null;
  zoningType?: string | null;
  roadAccess?: boolean | null;
  roadWidthFeet?: number | null;
  roadFacing?: boolean | null;
  fencingAvailable?: boolean | null;
  waterSource?: string | null;
  electricityAvailable?: boolean | null;
  landLevel?: string | null;
  suitableFor?: string | null;
  approvalType?: string | null;
  approvalNumber?: string | null;
  remarks?: string | null;
}

export interface CommercialLandDetailsResponse {
  surveyNumber: string | null;
  subdivisionNumber: string | null;
  landArea: number | null;
  areaUnit: AreaUnit | null;
  landCategory: string | null;
  zoningType: string | null;
  roadAccess: boolean | null;
  roadWidthFeet: number | null;
  roadFacing: boolean | null;
  fencingAvailable: boolean | null;
  waterSource: string | null;
  electricityAvailable: boolean | null;
  landLevel: string | null;
  suitableFor: string | null;
  approvalType: string | null;
  approvalNumber: string | null;
  remarks: string | null;
}

export interface PropertyImageResponse {
  id: string;
  imageUrl: string;
  displayOrder: number;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyResponse {
  id: string;

  title: string | null;
  description: string | null;

  propertyType: PropertyType;
  listingPurpose: ListingPurpose | null;

  expectedPrice: number | null;
  priceNegotiable: boolean;

  status: PropertyStatus;
  featured: boolean;

  ownerDetails: OwnerDetailsResponse | null;
  location: PropertyLocationResponse | null;

  residentialPlotDetails: ResidentialPlotDetailsResponse | null;
  agriculturalLandDetails: AgriculturalLandDetailsResponse | null;
  apartmentDetails: ApartmentDetailsResponse | null;
  independentHouseDetails: IndependentHouseDetailsResponse | null;
  villaDetails: VillaDetailsResponse | null;
  commercialPropertyDetails: CommercialPropertyDetailsResponse | null;
  commercialLandDetails: CommercialLandDetailsResponse | null;

  images: PropertyImageResponse[];

  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

export interface PropertySummary {
  id: string;
  title: string | null;
  propertyType: PropertyType;
  listingPurpose: ListingPurpose;
  expectedPrice: number | null;
  priceNegotiable: boolean;
  status: PropertyStatus;
  featured: boolean;
  village: string | null;
  mandal: string | null;
  district: string | null;
  area: number | null;
  areaUnit: AreaUnit | null;
  primaryImageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}