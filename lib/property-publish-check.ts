import type { PropertyResponse } from "@/types/property";

function requireText(missing: string[], value: string | null | undefined, label: string) {
  if (!value || !value.trim()) missing.push(label);
}

function requireValue(missing: string[], value: unknown, label: string) {
  if (value === null || value === undefined || value === "") missing.push(label);
}

function requirePositive(missing: string[], value: number | null | undefined, label: string) {
  if (value === null || value === undefined || Number.isNaN(value) || value <= 0) {
    missing.push(label);
  }
}

function requireMin(
  missing: string[],
  value: number | null | undefined,
  min: number,
  label: string
) {
  if (value === null || value === undefined || Number.isNaN(value) || value < min) {
    missing.push(label);
  }
}

/**
 * Mirrors backend PropertyPublishValidator so admins see every missing
 * mandatory public field before attempting to mark a property AVAILABLE.
 */
export function getMissingPublishFields(property: PropertyResponse): string[] {
  const missing: string[] = [];

  // 1. Basic details
  requireText(missing, property.title, "Title");
  requireText(missing, property.description, "Description");
  requireValue(missing, property.propertyType, "Property type");
  requireValue(missing, property.listingPurpose, "Listing purpose");
  requirePositive(missing, property.expectedPrice, "Expected price");

  // 2. Owner details
  if (!property.ownerDetails) {
    missing.push("Owner name", "Owner contact number");
  } else {
    requireText(missing, property.ownerDetails.ownerName, "Owner name");
    requireText(missing, property.ownerDetails.contactNumber, "Owner contact number");
  }

  // 3. Location details
  if (!property.location) {
    missing.push(
      "Location: Village",
      "Location: Mandal",
      "Location: District",
      "Location: State",
      "Location: Pincode"
    );
  } else {
    requireText(missing, property.location.village, "Location: Village");
    requireText(missing, property.location.mandal, "Location: Mandal");
    requireText(missing, property.location.district, "Location: District");
    requireText(missing, property.location.state, "Location: State");
    requireText(missing, property.location.pincode, "Location: Pincode");
  }

  // 4. Images
  if (!property.images || property.images.length === 0) {
    missing.push("At least 1 property image");
  }

  // 5. Type-specific public details
  switch (property.propertyType) {
    case "RESIDENTIAL_PLOT": {
      const d = property.residentialPlotDetails;
      if (!d) {
        missing.push("Residential plot details");
        break;
      }
      requireText(missing, d.plotNumber, "Plot number");
      requireText(missing, d.layoutName, "Layout name");
      requirePositive(missing, d.plotArea, "Plot area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireValue(missing, d.plotFacing, "Plot facing");
      requirePositive(missing, d.roadWidthFeet, "Road width (feet)");
      requireValue(missing, d.cornerPlot, "Corner plot");
      requireText(missing, d.approvalType, "Approval type");
      requireText(missing, d.approvalNumber, "Approval number");
      break;
    }
    case "AGRICULTURAL_LAND": {
      const d = property.agriculturalLandDetails;
      if (!d) {
        missing.push("Agricultural land details");
        break;
      }
      requireText(missing, d.surveyNumber, "Survey number");
      requirePositive(missing, d.landArea, "Land area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireText(missing, d.landType, "Land type");
      requireText(missing, d.soilType, "Soil type");
      requireText(missing, d.waterSource, "Water source");
      requireValue(missing, d.roadAccess, "Road access");
      if (d.roadAccess === true) {
        requirePositive(missing, d.roadWidthFeet, "Road width (feet)");
      }
      requireValue(missing, d.fencingAvailable, "Fencing available");
      requireText(missing, d.cultivationDetails, "Cultivation details");
      break;
    }
    case "APARTMENT": {
      const d = property.apartmentDetails;
      if (!d) {
        missing.push("Apartment details");
        break;
      }
      requireText(missing, d.apartmentName, "Apartment name");
      requireText(missing, d.flatNumber, "Flat number");
      requireMin(missing, d.floorNumber, 0, "Floor number");
      requireMin(missing, d.totalFloors, 1, "Total floors");
      requireMin(missing, d.bedrooms, 0, "Bedrooms");
      requireMin(missing, d.bathrooms, 0, "Bathrooms");
      requireMin(missing, d.balconies, 0, "Balconies");
      requirePositive(missing, d.builtUpArea, "Built-up area");
      requirePositive(missing, d.carpetArea, "Carpet area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireValue(missing, d.furnishingStatus, "Furnishing status");
      requireValue(missing, d.parkingAvailable, "Parking available");
      if (d.parkingAvailable === true) {
        requireText(missing, d.parkingDetails, "Parking details");
      }
      requireValue(missing, d.liftAvailable, "Lift available");
      requireText(missing, d.amenities, "Amenities");
      requireMin(missing, d.ageOfPropertyYears, 0, "Age of property (years)");
      break;
    }
    case "INDEPENDENT_HOUSE": {
      const d = property.independentHouseDetails;
      if (!d) {
        missing.push("Independent house details");
        break;
      }
      requireText(missing, d.houseName, "House name");
      requireText(missing, d.houseNumber, "House number");
      requireMin(missing, d.bedrooms, 0, "Bedrooms");
      requireMin(missing, d.bathrooms, 0, "Bathrooms");
      requireMin(missing, d.floors, 1, "Floors");
      requirePositive(missing, d.builtUpArea, "Built-up area");
      requirePositive(missing, d.plotArea, "Plot area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireValue(missing, d.facing, "Facing");
      requireValue(missing, d.furnishingStatus, "Furnishing status");
      requireValue(missing, d.parkingAvailable, "Parking available");
      if (d.parkingAvailable === true) {
        requireText(missing, d.parkingDetails, "Parking details");
      }
      requireValue(missing, d.balconyAvailable, "Balcony available");
      requireValue(missing, d.gardenAvailable, "Garden available");
      requireText(missing, d.waterSource, "Water source");
      requireMin(missing, d.ageOfPropertyYears, 0, "Age of property (years)");
      requireValue(missing, d.constructionStatus, "Construction status");
      requireText(missing, d.amenities, "Amenities");
      break;
    }
    case "VILLA": {
      const d = property.villaDetails;
      if (!d) {
        missing.push("Villa details");
        break;
      }
      requireText(missing, d.villaName, "Villa name");
      requireText(missing, d.villaNumber, "Villa number");
      requireMin(missing, d.bedrooms, 0, "Bedrooms");
      requireMin(missing, d.bathrooms, 0, "Bathrooms");
      requireMin(missing, d.floors, 1, "Floors");
      requirePositive(missing, d.builtUpArea, "Built-up area");
      requirePositive(missing, d.plotArea, "Plot area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireValue(missing, d.facing, "Facing");
      requireValue(missing, d.furnishingStatus, "Furnishing status");
      requireValue(missing, d.parkingAvailable, "Parking available");
      if (d.parkingAvailable === true) {
        requireText(missing, d.parkingDetails, "Parking details");
      }
      requireValue(missing, d.privateGarden, "Private garden");
      requireValue(missing, d.privatePool, "Private pool");
      requireValue(missing, d.terraceAvailable, "Terrace available");
      requireValue(missing, d.clubhouseAccess, "Clubhouse access");
      requireValue(missing, d.gatedCommunity, "Gated community");
      requireText(missing, d.waterSource, "Water source");
      requireMin(missing, d.ageOfPropertyYears, 0, "Age of property (years)");
      requireValue(missing, d.constructionStatus, "Construction status");
      requireText(missing, d.amenities, "Amenities");
      break;
    }
    case "COMMERCIAL_PROPERTY": {
      const d = property.commercialPropertyDetails;
      if (!d) {
        missing.push("Commercial property details");
        break;
      }
      requireText(missing, d.commercialPropertyName, "Commercial property name");
      requireText(missing, d.propertyCategory, "Property category");
      requireText(missing, d.unitNumber, "Unit number");
      requireMin(missing, d.floorNumber, 0, "Floor number");
      requireMin(missing, d.totalFloors, 1, "Total floors");
      requirePositive(missing, d.builtUpArea, "Built-up area");
      requirePositive(missing, d.carpetArea, "Carpet area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireValue(missing, d.furnishingStatus, "Furnishing status");
      requireValue(missing, d.parkingAvailable, "Parking available");
      if (d.parkingAvailable === true) {
        requireText(missing, d.parkingDetails, "Parking details");
      }
      requireValue(missing, d.liftAvailable, "Lift available");
      requireValue(missing, d.washroomAvailable, "Washroom available");
      requireValue(missing, d.powerBackup, "Power backup");
      requireValue(missing, d.roadFacing, "Road facing");
      requireText(missing, d.suitableFor, "Suitable for");
      requireMin(missing, d.ageOfPropertyYears, 0, "Age of property (years)");
      requireValue(missing, d.constructionStatus, "Construction status");
      requireText(missing, d.amenities, "Amenities");
      break;
    }
    case "COMMERCIAL_LAND": {
      const d = property.commercialLandDetails;
      if (!d) {
        missing.push("Commercial land details");
        break;
      }
      requireText(missing, d.surveyNumber, "Survey number");
      requirePositive(missing, d.landArea, "Land area");
      requireValue(missing, d.areaUnit, "Area unit");
      requireText(missing, d.landCategory, "Land category");
      requireText(missing, d.zoningType, "Zoning type");
      requireValue(missing, d.roadAccess, "Road access");
      if (d.roadAccess === true) {
        requirePositive(missing, d.roadWidthFeet, "Road width (feet)");
      }
      requireValue(missing, d.roadFacing, "Road facing");
      requireValue(missing, d.fencingAvailable, "Fencing available");
      requireText(missing, d.waterSource, "Water source");
      requireValue(missing, d.electricityAvailable, "Electricity available");
      requireText(missing, d.landLevel, "Land level");
      requireText(missing, d.suitableFor, "Suitable for");
      requireText(missing, d.approvalType, "Approval type");
      requireText(missing, d.approvalNumber, "Approval number");
      break;
    }
  }

  return missing;
}
