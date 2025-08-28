/**
 * Data Transformation Utilities
 * Handles conversion between frontend and backend data structures
 */

/**
 * Transform backend permit package to frontend format
 * @param {Object} backendPackage - Package data from backend
 * @returns {Object} Frontend package format
 */
export const transformBackendPackage = (backendPackage) => {
  return {
    id: backendPackage.id.toString(),
    customerName: backendPackage.customer?.name || 'Unknown Customer',
    propertyAddress: backendPackage.customer?.address || 'No Address',
    county: backendPackage.county,
    status: backendPackage.status,
    createdAt: backendPackage.createdAt,
    updatedAt: backendPackage.updatedAt,
    documents: backendPackage.documents?.map(doc => ({
      id: doc.id,
      name: doc.fileName,
      version: 1, // Backend doesn't have versioning yet
      uploadedAt: doc.uploadedAt,
      uploader: 'System', // Backend doesn't track uploader yet
      url: `/api/documents/${doc.id}/download`, // Construct download URL
      documentType: doc.documentType,
    })) || [],
    checklist: [
      // Default checklist items based on status
      { id: 1, item: "Initial Application", completed: backendPackage.status !== 'Draft' },
      { id: 2, item: "Site Plan", completed: backendPackage.status === 'Completed' },
      { id: 3, item: "Final Inspection", completed: backendPackage.status === 'Completed' },
    ],
    // Backend specific fields
    customerId: backendPackage.customerId,
    contractorId: backendPackage.contractorId,
    contractor: backendPackage.contractor,
  };
};

/**
 * Transform frontend package to backend format
 * @param {Object} frontendPackage - Package data from frontend
 * @returns {Object} Backend package format
 */
export const transformFrontendPackage = (frontendPackage) => {
  return {
    county: frontendPackage.county,
    status: frontendPackage.status,
    customerId: frontendPackage.customerId,
    contractorId: frontendPackage.contractorId,
  };
};

/**
 * Transform backend customer to frontend format
 * @param {Object} backendCustomer - Customer data from backend
 * @returns {Object} Frontend customer format
 */
export const transformBackendCustomer = (backendCustomer) => {
  return {
    id: backendCustomer.id,
    name: backendCustomer.name,
    email: backendCustomer.email || '',
    phone: backendCustomer.phone || '',
    address: backendCustomer.address || '',
  };
};

/**
 * Transform frontend customer to backend format
 * @param {Object} frontendCustomer - Customer data from frontend
 * @returns {Object} Backend customer format
 */
export const transformFrontendCustomer = (frontendCustomer) => {
  return {
    name: frontendCustomer.name,
    email: frontendCustomer.email,
    phone: frontendCustomer.phone,
    address: frontendCustomer.address,
  };
};

/**
 * Transform backend contractor to frontend format
 * @param {Object} backendContractor - Contractor data from backend
 * @returns {Object} Frontend contractor format
 */
export const transformBackendContractor = (backendContractor) => {
  return {
    id: backendContractor.id,
    companyName: backendContractor.companyName,
    licenseNumber: backendContractor.licenseNumber,
    contactPerson: backendContractor.contactPerson || '',
    email: backendContractor.email || '',
    phone: backendContractor.phone || '',
  };
};

/**
 * Transform frontend contractor to backend format
 * @param {Object} frontendContractor - Contractor data from frontend
 * @returns {Object} Backend contractor format
 */
export const transformFrontendContractor = (frontendContractor) => {
  return {
    companyName: frontendContractor.companyName,
    licenseNumber: frontendContractor.licenseNumber,
    contactPerson: frontendContractor.contactPerson,
    email: frontendContractor.email,
    phone: frontendContractor.phone,
  };
};

/**
 * Transform backend document to frontend format
 * @param {Object} backendDocument - Document data from backend
 * @returns {Object} Frontend document format
 */
export const transformBackendDocument = (backendDocument) => {
  return {
    id: backendDocument.id,
    name: backendDocument.fileName,
    version: 1, // Backend doesn't have versioning yet
    uploadedAt: backendDocument.uploadedAt,
    uploader: 'System', // Backend doesn't track uploader yet
    url: `/api/documents/${backendDocument.id}/download`,
    documentType: backendDocument.documentType,
  };
};

/**
 * Transform frontend document to backend format
 * @param {Object} frontendDocument - Document data from frontend
 * @returns {Object} Backend document format
 */
export const transformFrontendDocument = (frontendDocument) => {
  return {
    fileName: frontendDocument.name,
    documentType: frontendDocument.documentType || 'Attachment',
  };
};

/**
 * Transform backend user to frontend format
 * @param {Object} backendUser - User data from backend
 * @returns {Object} Frontend user format
 */
export const transformBackendUser = (backendUser) => {
  return {
    id: backendUser.id,
    email: backendUser.email,
    role: backendUser.role,
    name: backendUser.email.split('@')[0], // Simple name extraction
  };
};

/**
 * Transform frontend user to backend format
 * @param {Object} frontendUser - User data from frontend
 * @returns {Object} Backend user format
 */
export const transformFrontendUser = (frontendUser) => {
  return {
    email: frontendUser.email,
    password: frontendUser.password,
    role: frontendUser.role,
  };
};

/**
 * Transform array of backend packages to frontend format
 * @param {Array} backendPackages - Array of backend packages
 * @returns {Array} Array of frontend packages
 */
export const transformBackendPackages = (backendPackages) => {
  return backendPackages.map(transformBackendPackage);
};

/**
 * Transform array of backend customers to frontend format
 * @param {Array} backendCustomers - Array of backend customers
 * @returns {Array} Array of frontend customers
 */
export const transformBackendCustomers = (backendCustomers) => {
  return backendCustomers.map(transformBackendCustomer);
};

/**
 * Transform array of backend contractors to frontend format
 * @param {Array} backendContractors - Array of backend contractors
 * @returns {Array} Array of frontend contractors
 */
export const transformBackendContractors = (backendContractors) => {
  return backendContractors.map(transformBackendContractor);
};

/**
 * Transform array of backend documents to frontend format
 * @param {Array} backendDocuments - Array of backend documents
 * @returns {Array} Array of frontend documents
 */
export const transformBackendDocuments = (backendDocuments) => {
  return backendDocuments.map(transformBackendDocument);
};
