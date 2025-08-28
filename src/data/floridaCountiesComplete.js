// All 67 Florida Counties with Mobile Home and Modular Home Permit Checklists
const generateCountyData = () => {
  const counties = [
    "Alachua", "Baker", "Bay", "Bradford", "Brevard", "Broward", "Calhoun", "Charlotte", "Citrus", "Clay",
    "Collier", "Columbia", "DeSoto", "Dixie", "Duval", "Escambia", "Flagler", "Franklin", "Gadsden", "Gilchrist",
    "Glades", "Gulf", "Hamilton", "Hardee", "Hendry", "Hernando", "Highlands", "Hillsborough", "Holmes", "Indian River",
    "Jackson", "Jefferson", "Lafayette", "Lake", "Lee", "Leon", "Levy", "Liberty", "Madison", "Manatee",
    "Marion", "Martin", "Miami-Dade", "Monroe", "Nassau", "Okaloosa", "Okeechobee", "Orange", "Osceola", "Palm Beach",
    "Pasco", "Pinellas", "Polk", "Putnam", "Santa Rosa", "Sarasota", "Seminole", "St. Johns", "St. Lucie", "Sumter",
    "Suwannee", "Taylor", "Union", "Volusia", "Wakulla", "Walton", "Washington"
  ];

  const mobileHomeChecklist = [
    { id: 1, item: "Completed Application Form", required: true },
    { id: 2, item: "Site Plan", required: true },
    { id: 3, item: "Manufacturer's Specifications", required: true },
    { id: 4, item: "Foundation Plans", required: true },
    { id: 5, item: "HUD Label Verification", required: true },
    { id: 6, item: "Tie-down System Details", required: true },
    { id: 7, item: "Utility Connection Plans", required: true },
    { id: 8, item: "Wind Load Analysis", required: true },
    { id: 9, item: "Contractor License Copy", required: true },
    { id: 10, item: "Flood Zone Compliance", required: false },
  ];

  const modularHomeChecklist = [
    { id: 1, item: "Completed Application Form", required: true },
    { id: 2, item: "Site Plan", required: true },
    { id: 3, item: "Modular Unit Specifications", required: true },
    { id: 4, item: "State Modular Certification", required: true },
    { id: 5, item: "Foundation Design", required: true },
    { id: 6, item: "Structural Connection Details", required: true },
    { id: 7, item: "Energy Code Compliance", required: true },
    { id: 8, item: "Fire Safety Review", required: true },
    { id: 9, item: "Building Plans", required: true },
    { id: 10, item: "Contractor License Copy", required: true },
    { id: 11, item: "Septic System Design", required: false },
  ];

  const countyData = {};
  
  counties.forEach(county => {
    countyData[county] = {
      "Mobile Home Permit": [...mobileHomeChecklist],
      "Modular Home Permit": [...modularHomeChecklist]
    };
  });

  return countyData;
};

// Export the generated data
export const FLORIDA_COUNTIES_DATA = generateCountyData();
export const FLORIDA_COUNTIES_LIST = [
  "Alachua", "Baker", "Bay", "Bradford", "Brevard", "Broward", "Calhoun", "Charlotte", "Citrus", "Clay",
  "Collier", "Columbia", "DeSoto", "Dixie", "Duval", "Escambia", "Flagler", "Franklin", "Gadsden", "Gilchrist",
  "Glades", "Gulf", "Hamilton", "Hardee", "Hendry", "Hernando", "Highlands", "Hillsborough", "Holmes", "Indian River",
  "Jackson", "Jefferson", "Lafayette", "Lake", "Lee", "Leon", "Levy", "Liberty", "Madison", "Manatee",
  "Marion", "Martin", "Miami-Dade", "Monroe", "Nassau", "Okaloosa", "Okeechobee", "Orange", "Osceola", "Palm Beach",
  "Pasco", "Pinellas", "Polk", "Putnam", "Santa Rosa", "Sarasota", "Seminole", "St. Johns", "St. Lucie", "Sumter",
  "Suwannee", "Taylor", "Union", "Volusia", "Wakulla", "Walton", "Washington"
];
