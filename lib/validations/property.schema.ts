import { z } from "zod";

// Shared validators

const optionalDecimal = (label: string) =>
  z.string().refine(
    (value) =>
      value.trim() === "" ||
      (Number.isFinite(Number(value)) && Number(value) >= 0.01),
    `${label} must be at least 0.01`
  );

const optionalInteger = (label: string, minimum: number) =>
  z.string().refine(
    (value) =>
      value === "" ||
      (Number.isInteger(Number(value)) && Number(value) >= minimum),
    `${label} must be ${minimum} or greater`
  );

// Agricultural Land

export const agriculturalLandDetailsSchema = z.object({
  surveyNumber: z.string().max(100),
  subdivisionNumber: z.string().max(100),
  landArea: optionalDecimal("Land area"),
  areaUnit: z.string(),
  landType: z.string().max(100),
  soilType: z.string().max(100),
  waterSource: z.string(),
  roadAccess: z.boolean().nullable(),
  roadWidthFeet: optionalDecimal("Road width"),
  fencingAvailable: z.boolean().nullable(),
  cultivationDetails: z.string(),
  remarks: z.string(),
});

// Apartment

export const apartmentDetailsSchema = z.object({
  apartmentName: z.string().max(200),
  flatNumber: z.string().max(50),

  floorNumber: optionalInteger("Floor number", 0),
  totalFloors: optionalInteger("Total floors", 1),
  bedrooms: optionalInteger("Bedrooms", 0),
  bathrooms: optionalInteger("Bathrooms", 0),
  balconies: optionalInteger("Balconies", 0),

  builtUpArea: optionalDecimal("Built-up area"),
  carpetArea: optionalDecimal("Carpet area"),

  areaUnit: z.string(),
  furnishingStatus: z.string(),

  parkingAvailable: z.boolean().nullable(),
  parkingDetails: z.string(),

  liftAvailable: z.boolean().nullable(),
  amenities: z.string(),

  ageOfPropertyYears: optionalInteger("Property age", 0),

  remarks: z.string(),
});

// Commercial Land

export const commercialLandDetailsSchema = z.object({
  surveyNumber: z.string().max(100),
  subdivisionNumber: z.string().max(100),

  landArea: optionalDecimal("Land area"),
  areaUnit: z.string(),

  landCategory: z.string().max(50),
  zoningType: z.string().max(50),

  roadAccess: z.boolean().nullable(),
  roadWidthFeet: optionalDecimal("Road width"),
  roadFacing: z.boolean().nullable(),
  fencingAvailable: z.boolean().nullable(),

  waterSource: z.string(),
  electricityAvailable: z.boolean().nullable(),

  landLevel: z.string().max(50),
  suitableFor: z.string(),

  approvalType: z.string().max(50),
  approvalNumber: z.string().max(100),

  remarks: z.string(),
});


export const commercialPropertyDetailsSchema = z.object({
  commercialPropertyName: z.string().max(200),
  propertyCategory: z.string().max(50),
  unitNumber: z.string().max(50),

  floorNumber: optionalInteger("Floor number", 0),
  totalFloors: optionalInteger("Total floors", 1),

  builtUpArea: optionalDecimal("Built-up area"),
  carpetArea: optionalDecimal("Carpet area"),

  areaUnit: z.string(),
  furnishingStatus: z.string(),

  parkingAvailable: z.boolean().nullable(),
  parkingDetails: z.string(),
  liftAvailable: z.boolean().nullable(),
  washroomAvailable: z.boolean().nullable(),
  powerBackup: z.boolean().nullable(),
  roadFacing: z.boolean().nullable(),

  suitableFor: z.string(),
  ageOfPropertyYears: optionalInteger("Property age", 0),

  constructionStatus: z.string(),

  amenities: z.string(),
  remarks: z.string(),
});


export const independentHouseDetailsSchema = z.object({
  houseName: z.string().max(200),
  houseNumber: z.string().max(50),

  bedrooms: optionalInteger("Bedrooms", 0),
  bathrooms: optionalInteger("Bathrooms", 0),
  floors: optionalInteger("Floors", 1),

  builtUpArea: optionalDecimal("Built-up area"),
  plotArea: optionalDecimal("Plot area"),

  areaUnit: z.string(),
  facing: z.string(),
  furnishingStatus: z.string(),

  parkingAvailable: z.boolean().nullable(),
  parkingDetails: z.string(),
  balconyAvailable: z.boolean().nullable(),
  gardenAvailable: z.boolean().nullable(),

  waterSource: z.string(),
  ageOfPropertyYears: optionalInteger("Property age", 0),
  constructionStatus: z.string(),

  amenities: z.string(),
  remarks: z.string(),
});


export const ownerDetailsSchema = z.object({
  ownerName: z.string().max(150),
  contactNumber: z.string().max(20),
  additionalDetails: z.string(),
});

export const propertyLocationSchema = z.object({
  village: z.string().max(150),
  mandal: z.string().max(150),
  district: z.string().max(100),
  state: z.string().max(100),
  pincode: z.string().max(10),

  longitude: z.string().refine(
    (value) =>
      value.trim() === "" ||
      (Number.isFinite(Number(value)) &&
        Number(value) >= -180 &&
        Number(value) <= 180),
    "Longitude must be between -180 and 180"
  ),

  latitude: z.string().refine(
    (value) =>
      value.trim() === "" ||
      (Number.isFinite(Number(value)) &&
        Number(value) >= -90 &&
        Number(value) <= 90),
    "Latitude must be between -90 and 90"
  ),

  remark: z.string(),
});

export const residentialPlotDetailsSchema = z.object({
  plotNumber: z.string().max(100),
  layoutName: z.string().max(200),
  plotArea: optionalDecimal("Plot area"),
  areaUnit: z.string(),
  plotFacing: z.string(),
  roadWidthFeet: optionalDecimal("Road width"),
  cornerPlot: z.boolean().nullable(),
  approvalType: z.string().max(50),
  approvalNumber: z.string().max(100),
  boundaryDetails: z.string(),
  remarks: z.string(),
});


export const villaDetailsSchema = z.object({
  villaName: z.string().max(200),
  villaNumber: z.string().max(50),

  bedrooms: optionalInteger("Bedrooms", 0),
  bathrooms: optionalInteger("Bathrooms", 0),
  floors: optionalInteger("Floors", 1),

  builtUpArea: optionalDecimal("Built-up area"),
  plotArea: optionalDecimal("Plot area"),

  areaUnit: z.string(),
  facing: z.string(),
  furnishingStatus: z.string(),

  parkingAvailable: z.boolean().nullable(),
  parkingDetails: z.string(),

  privateGarden: z.boolean().nullable(),
  privatePool: z.boolean().nullable(),
  terraceAvailable: z.boolean().nullable(),
  clubhouseAccess: z.boolean().nullable(),
  gatedCommunity: z.boolean().nullable(),

  waterSource: z.string(),
  ageOfPropertyYears: optionalInteger("Property age", 0),
  constructionStatus: z.string(),

  amenities: z.string(),
  remarks: z.string(),
});



// Main Property Schema

export const createPropertySchema = z.object({
  title: z.string().max(200, "Title cannot exceed 200 characters"),
  description: z.string(),

  propertyType: z
    .enum([
      "",
      "RESIDENTIAL_PLOT",
      "AGRICULTURAL_LAND",
      "APARTMENT",
      "INDEPENDENT_HOUSE",
      "VILLA",
      "COMMERCIAL_PROPERTY",
      "COMMERCIAL_LAND",
    ])
    .refine((value) => value !== "", "Please select a property type"),

  listingPurpose: z
    .enum(["", "SALE", "RENT", "LEASE"])
    .refine((value) => value !== "", "Please select a listing purpose"),

  expectedPrice: optionalDecimal("Expected price"),
  priceNegotiable: z.boolean(),

  ownerDetails: ownerDetailsSchema,
  location: propertyLocationSchema,

  agriculturalLandDetails: agriculturalLandDetailsSchema,
  apartmentDetails: apartmentDetailsSchema,
  commercialLandDetails: commercialLandDetailsSchema,
  commercialPropertyDetails: commercialPropertyDetailsSchema, 
  independentHouseDetails: independentHouseDetailsSchema,
  residentialPlotDetails: residentialPlotDetailsSchema,
  villaDetails: villaDetailsSchema,
});

// IMPORTANT: Export both input and output types.

export type CreatePropertyFormInput = z.input<
  typeof createPropertySchema
>;

export type CreatePropertyFormValues = z.output<
  typeof createPropertySchema
>;
