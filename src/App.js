import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useApi } from './hooks/useApi';
import CountyManagement from './components/CountyManagement';
import { permitsAPI } from './api';
import { transformBackendPackages } from './utils/dataTransformers';
import { 
    Package, 
    FileText, 
    Users, 
    Settings, 
    LogOut, 
    Plus, 
    Search, 
    Filter, 
    Calendar,
    MapPin,
    CheckCircle,
    Clock,
    AlertCircle,
    ChevronRight,
    Upload,
    Download,
    Eye,
    Edit,
    Trash,
    X as XIcon
} from 'lucide-react';

// Import UI components
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/Card';
import { Button } from './components/ui/Button';
import { Input } from './components/ui/Input';
import { Select } from './components/ui/Select';
import { Badge } from './components/ui/Badge';
import { Modal } from './components/ui/Modal';
import { Label } from './components/ui/Label';
import { FLORIDA_COUNTIES_DATA, FLORIDA_COUNTIES_LIST } from './data/floridaCountiesComplete';

// --- MOCK DATA ---
// In a real application, this data would come from a backend API.

const MOCK_USERS = {
  "admin@permitpro.com": { id: 1, name: "Admin User", email: "admin@permitpro.com", password: "password123", role: "Admin" },
  "user@permitpro.com": { id: 2, name: "Regular User", email: "user@permitpro.com", password: "password123", role: "User" },
};

// County-specific permit checklists - Now using comprehensive data for all 67 counties
const COUNTY_CHECKLISTS = FLORIDA_COUNTIES_DATA;





const MOCK_PACKAGES = [
  {
    id: "PKG-001",
    customerName: "John Doe",
    customerEmail: "john.doe@email.com",
    customerPhone: "(305) 555-0123",
    propertyAddress: "123 Main St, Miami, FL 33101",
    county: "Miami-Dade",
    permitType: "Mobile Home Permit",
    contractorName: "ABC Construction Co.",
    contractorLicense: "FL-12345",
    contractorAddress: "456 Business Blvd, Miami, FL 33102",
    contractorPhone: "(305) 555-0456",
    status: "Draft",
    createdAt: "2024-08-15T10:00:00Z",
    updatedAt: "2024-08-20T14:30:00Z",
    documents: [
      { id: 1, name: "Architectural Plans", version: 2, uploadedAt: "2024-08-16T11:00:00Z", uploader: "Admin User", url: "/docs/plans_v2.pdf" },
      { id: 2, name: "Engineering Specs", version: 1, uploadedAt: "2024-08-17T09:20:00Z", uploader: "Admin User", url: "/docs/specs_v1.pdf" },
    ],
    checklist: [
      { id: 1, item: "Site Plan", completed: true, required: true },
      { id: 2, item: "Foundation Specifications", completed: true, required: true },
      { id: 3, item: "Manufacturer's Installation Manual", completed: false, required: true },
      { id: 4, item: "HUD Label Verification", completed: false, required: true },
      { id: 5, item: "Tie-down System Details", completed: false, required: true },
      { id: 6, item: "Utility Connection Plans", completed: false, required: true },
      { id: 7, item: "Flood Zone Compliance", completed: false, required: true },
      { id: 8, item: "Wind Load Calculations", completed: false, required: true },
    ]
  },
  {
    id: "PKG-002",
    customerName: "Jane Smith",
    customerEmail: "jane.smith@email.com",
    customerPhone: "(407) 555-0789",
    propertyAddress: "456 Oak Ave, Orlando, FL 32801",
    county: "Orange",
    permitType: "Modular Home Permit",
    contractorName: "Orlando Builders LLC",
    contractorLicense: "FL-67890",
    contractorAddress: "789 Construction Way, Orlando, FL 32803",
    contractorPhone: "(407) 555-0123",
    status: "In Review",
    createdAt: "2024-08-18T16:45:00Z",
    updatedAt: "2024-08-22T08:00:00Z",
    documents: [
      { id: 3, name: "Permit Application Form", version: 1, uploadedAt: "2024-08-18T17:00:00Z", uploader: "Regular User", url: "/docs/app_form_v1.pdf" },
    ],
    checklist: [
        { id: 1, item: "Completed Application Form", completed: true, required: true },
        { id: 2, item: "Notice of Commencement", completed: true, required: true },
        { id: 3, item: "Contractor License Copy", completed: true, required: true },
        { id: 4, item: "Site Survey", completed: false, required: true },
        { id: 5, item: "Building Plans", completed: false, required: true },
        { id: 6, item: "Modular Certification", completed: false, required: true },
        { id: 7, item: "Foundation Engineering", completed: false, required: true },
        { id: 8, item: "Energy Calculations", completed: false, required: true },
        { id: 9, item: "Septic System Approval", completed: false, required: false },
    ]
  },
  {
    id: "PKG-003",
    customerName: "Carlos Garcia",
    propertyAddress: "789 Pine Ln, Tampa, FL 33602",
    county: "Hillsborough",
    permitType: "Mobile Home Permit",
    status: "Approved",
    createdAt: "2024-07-01T09:00:00Z",
    updatedAt: "2024-07-25T11:00:00Z",
    documents: [
      { id: 4, name: "Final Inspection Report", version: 1, uploadedAt: "2024-07-24T15:00:00Z", uploader: "Admin User", url: "/docs/inspection_v1.pdf" },
      { id: 5, name: "Certificate of Occupancy", version: 1, uploadedAt: "2024-07-25T10:30:00Z", uploader: "Admin User", url: "/docs/co_v1.pdf" },
    ],
    checklist: [
        { id: 1, item: "All inspections passed", completed: true, required: true },
        { id: 2, item: "Final paperwork filed", completed: true, required: true },
        { id: 3, item: "Manufacturer's Documentation", completed: true, required: true },
        { id: 4, item: "Foundation Inspection", completed: true, required: true },
        { id: 5, item: "Utility Final Inspection", completed: true, required: true },
        { id: 6, item: "Certificate of Completion", completed: true, required: true },
    ]
  },
];

// Using comprehensive county data from floridaCountiesComplete.js

// --- ICONS (as SVG components) ---
// Using inline SVGs to avoid external dependencies.

const FileIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
  </svg>
);

const PlusCircleIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="16" />
    <line x1="8" y1="12" x2="16" y2="12" />
  </svg>
);

const LogOutIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);

const UploadCloudIcon = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
        <path d="M12 12v9" />
        <path d="m16 16-4-4-4 4" />
    </svg>
);





/**
 * LoadingSpinner Component
 * Displays a loading spinner while content is being fetched
 */
const LoadingSpinner = () => (
    <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
    </div>
);

/**
 * ErrorMessage Component
 * Displays error messages with retry functionality
 */
const ErrorMessage = ({ message, onRetry }) => (
    <div className="text-center py-8">
        <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Something went wrong</h3>
        <p className="text-gray-500 mb-4">{message}</p>
        {onRetry && (
            <Button onClick={onRetry}>
                Try Again
            </Button>
        )}
    </div>
);

// --- APPLICATION COMPONENTS ---

/**
 * LoginPage Component
 * Handles user authentication
 */
const LoginPage = ({ onLogin }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');

        try {
            await onLogin(username, password);
        } catch (err) {
            setError(err.message || 'Login failed. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
            <div className="sm:mx-auto sm:w-full sm:max-w-md">
                <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
                    Welcome to PermitPro
                </h2>
                <p className="mt-2 text-center text-sm text-gray-600">
                    Sign in to manage your permit applications
                </p>
            </div>

            <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
                <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
                    <form className="space-y-6" onSubmit={handleSubmit}>
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700">
                                Username
                            </label>
                            <div className="mt-1">
                                <Input
                                    id="username"
                                    name="username"
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    placeholder="Enter your username"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password
                            </label>
                            <div className="mt-1">
                                <Input
                                    id="password"
                                    name="password"
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter your password"
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="text-red-600 text-sm text-center">
                                {error}
                            </div>
                        )}

                        <div>
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full"
                            >
                                {isLoading ? 'Signing in...' : 'Sign in'}
                            </Button>
                        </div>
                    </form>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">Demo Credentials</span>
                            </div>
                        </div>
                        <div className="mt-4 text-center text-sm text-gray-600">
                            <p><strong>Admin:</strong> admin / admin123</p>
                            <p><strong>User:</strong> user / user123</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

/**
 * PackageCard Component
 * A reusable component for displaying a single permit package in the dashboard.
 */
const PackageCard = ({ pkg, onClick }) => {
    const handleClick = () => {
        console.log('PackageCard clicked:', pkg);
        onClick();
    };

    return (
        <div className="p-6 cursor-pointer hover:bg-gray-50 transition-colors" onClick={handleClick}>
            <div className="flex justify-between items-start">
                <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">{pkg.id}</h3>
                    <p className="text-gray-600 mt-1">{pkg.propertyAddress}</p>
                    {pkg.permitType && (
                        <p className="text-sm text-blue-600 font-medium mt-1">
                            {pkg.permitType}
                        </p>
                    )}
                </div>
                <Badge status={pkg.status}>{pkg.status}</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mt-4">
                <div><strong className="text-gray-600">Customer:</strong> {pkg.customerName}</div>
                <div><strong className="text-gray-600">County:</strong> {pkg.county}</div>
                {pkg.contractorName && (
                    <div><strong className="text-gray-600">Contractor:</strong> {pkg.contractorName}</div>
                )}
                {pkg.contractorLicense && (
                    <div><strong className="text-gray-600">License:</strong> {pkg.contractorLicense}</div>
                )}
                <div><strong className="text-gray-600">Created:</strong> {new Date(pkg.createdAt).toLocaleString()}</div>
                <div><strong className="text-gray-600">Updated:</strong> {new Date(pkg.updatedAt).toLocaleString()}</div>
            </div>
        </div>
    );
};

/**
 * CreatePackageModal Component
 * A modal form for creating a new permit package.
 */
const CreatePackageModal = ({ isOpen, onClose, onPackageCreate }) => {
    const [customerName, setCustomerName] = useState('');
    const [customerEmail, setCustomerEmail] = useState('');
    const [customerPhone, setCustomerPhone] = useState('');
    const [propertyAddress, setPropertyAddress] = useState('');
    const [propertyCity, setPropertyCity] = useState('');
    const [propertyZip, setPropertyZip] = useState('');
    const [county, setCounty] = useState(FLORIDA_COUNTIES_LIST[0]);
    const [permitType, setPermitType] = useState('Mobile Home Permit');
    const [contractorName, setContractorName] = useState('');
    const [contractorLicense, setContractorLicense] = useState('');
    const [contractorAddress, setContractorAddress] = useState('');
    const [contractorPhone, setContractorPhone] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        
        // Get the county and permit type specific checklist
        const countyData = COUNTY_CHECKLISTS[county] || {};
        const permitChecklist = countyData[permitType] || [];
        const initialChecklist = permitChecklist.map(item => ({
            id: item.id,
            item: item.item,
            completed: false,
            required: item.required
        }));

        const newPackage = {
            id: `PKG-${String(Date.now()).slice(-3)}`,
            customerName,
            customerEmail,
            customerPhone,
            propertyAddress: `${propertyAddress}, ${propertyCity}, FL ${propertyZip}`,
            county,
            permitType,
            contractorName,
            contractorLicense,
            contractorAddress,
            contractorPhone,
            status: "Draft",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            documents: [],
            checklist: initialChecklist
        };
        onPackageCreate(newPackage);
        // Reset form and close
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhone('');
        setPropertyAddress('');
        setPropertyCity('');
        setPropertyZip('');
        setCounty(FLORIDA_COUNTIES_LIST[0]);
        setPermitType('Mobile Home Permit');
        setContractorName('');
        setContractorLicense('');
        setContractorAddress('');
        setContractorPhone('');
        onClose();
    };

    const permitTypes = ['Mobile Home Permit', 'Modular Home Permit'];

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between p-6 border-b border-gray-200">
                    <div>
                        <h2 className="text-xl font-semibold text-gray-900">Create New Permit Package</h2>
                        <p className="text-gray-600 mt-1">Fill in the details below to start a new package.</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <XIcon className="h-5 w-5" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {/* Customer Information */}
                    <div className="border-b border-gray-200 pb-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Customer Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Customer Name *</label>
                                <Input value={customerName} onChange={e => setCustomerName(e.target.value)} required />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Customer Email</label>
                                <Input type="email" value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Customer Phone</label>
                                <Input type="tel" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
                            </div>
                        </div>
                    </div>

                    {/* Property Information */}
                    <div className="border-b border-gray-200 pb-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Property Information</h3>
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Property Address *</label>
                                <Input value={propertyAddress} onChange={e => setPropertyAddress(e.target.value)} required />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">City</label>
                                    <Input value={propertyCity} onChange={e => setPropertyCity(e.target.value)} />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-sm font-medium text-gray-700">ZIP Code</label>
                                    <Input value={propertyZip} onChange={e => setPropertyZip(e.target.value)} />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">County *</label>
                                <Select value={county} onChange={e => setCounty(e.target.value)}>
                                    {FLORIDA_COUNTIES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                                </Select>
                            </div>
                        </div>
                    </div>

                    {/* Contractor Information */}
                    <div className="border-b border-gray-200 pb-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Contractor Information</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Contractor Name</label>
                                <Input value={contractorName} onChange={e => setContractorName(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">License Number</label>
                                <Input value={contractorLicense} onChange={e => setContractorLicense(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Contractor Address</label>
                                <Input value={contractorAddress} onChange={e => setContractorAddress(e.target.value)} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-gray-700">Contractor Phone</label>
                                <Input type="tel" value={contractorPhone} onChange={e => setContractorPhone(e.target.value)} />
                            </div>
                        </div>
                    </div>

                    {/* Permit Information */}
                    <div className="border-b border-gray-200 pb-4">
                        <h3 className="text-lg font-medium text-gray-700">Permit Type *</h3>
                        <Select value={permitType} onChange={e => setPermitType(e.target.value)}>
                            {permitTypes.map(type => <option key={type} value={type}>{type}</option>)}
                        </Select>
                    </div>
                    
                    {/* Show county checklist preview */}
                    {county && permitType && COUNTY_CHECKLISTS[county] && COUNTY_CHECKLISTS[county][permitType] && (
                        <div className="space-y-1">
                            <label className="text-sm font-medium text-gray-700">County Checklist Preview</label>
                            <div className="p-3 bg-gray-50 rounded-lg max-h-32 overflow-y-auto">
                                <p className="text-xs text-gray-600 mb-2">
                                    This {permitType.toLowerCase()} package will include {COUNTY_CHECKLISTS[county][permitType].length} checklist items:
                                </p>
                                <ul className="text-xs text-gray-700 space-y-1">
                                    {COUNTY_CHECKLISTS[county][permitType].slice(0, 5).map((item, index) => (
                                        <li key={item.id} className="flex items-center gap-2">
                                            <span className="text-gray-500">•</span>
                                            <span>{item.item}</span>
                                            {item.required && (
                                                <span className="text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">
                                                    Required
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                    {COUNTY_CHECKLISTS[county][permitType].length > 5 && (
                                        <li className="text-xs text-gray-500 italic">
                                            ...and {COUNTY_CHECKLISTS[county][permitType].length - 5} more items
                                        </li>
                                    )}
                                </ul>
                            </div>
                        </div>
                    )}
                    
                    <div className="flex justify-end gap-2 pt-4 border-t">
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Create Package</Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/**
 * UploadDocumentModal Component
 * A modal for uploading new documents to a package.
 */
const UploadDocumentModal = ({ isOpen, onClose, onDocumentUpload, packageId }) => {
    const [file, setFile] = useState(null);
    const [uploadProgress, setUploadProgress] = useState(0);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = () => {
        if (!file) return;

        // Simulate file upload progress
        setUploadProgress(0);
        const interval = setInterval(() => {
            setUploadProgress(prev => {
                if (prev >= 100) {
                    clearInterval(interval);
                    
                    const newDocument = {
                        id: Date.now(),
                        name: file.name,
                        version: 1, // Simplified versioning
                        uploadedAt: new Date().toISOString(),
                        uploader: "Current User", // In real app, get from auth context
                        url: `/docs/${file.name}`
                    };
                    onDocumentUpload(packageId, newDocument);
                    
                    // Reset and close
                    setFile(null);
                    setUploadProgress(0);
                    onClose();
                    return 100;
                }
                return prev + 10;
            });
        }, 200);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <CardTitle>Upload Document</CardTitle>
            <CardDescription>Select a file to add to package {packageId}.</CardDescription>
            <div className="mt-6 space-y-4">
                <div className="flex items-center justify-center w-full">
                    <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <UploadCloudIcon className="w-10 h-10 mb-3 text-gray-400" />
                            <p className="mb-2 text-sm text-gray-500"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                            <p className="text-xs text-gray-500">PDF, PNG, JPG (MAX. 10MB)</p>
                        </div>
                        <input id="dropzone-file" type="file" className="hidden" onChange={handleFileChange} />
                    </label>
                </div>
                {file && <p className="text-sm text-center text-gray-600">Selected file: {file.name}</p>}
                {uploadProgress > 0 && (
                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: `${uploadProgress}%` }}></div>
                    </div>
                )}
                <div className="flex justify-end gap-2 pt-4">
                    <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleUpload} disabled={!file || uploadProgress > 0}>
                        {uploadProgress > 0 ? 'Uploading...' : 'Upload'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

/**
 * Dashboard Component
 * The main view after login, displaying a list of permit packages
 */
const Dashboard = ({ packages, onSelectPackage, onLogout, user, onPackageCreate }) => {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // Debug: Log packages received
    useEffect(() => {
        console.log('Dashboard received packages:', packages);
        console.log('Packages length:', packages.length);
    }, [packages]);

    // Debug: Log when onSelectPackage is called
    const handlePackageSelect = (pkg) => {
        console.log('Dashboard: Package selected:', pkg);
        onSelectPackage(pkg);
    };

    // Filter packages based on search input and status
    const filteredPackages = useMemo(() => {
        console.log('Filtering packages:', packages, 'search:', searchTerm, 'status:', statusFilter);
        return packages.filter(p => {
            const matchesSearch = p.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                p.propertyAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                p.id.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [packages, searchTerm, statusFilter]);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900">Permit Packages</h1>
                            <p className="text-gray-600 mt-1">Manage your permit applications and track progress</p>
                        </div>
                        <Button onClick={() => setIsCreateModalOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Package
                        </Button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search packages..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div>
                            <Select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                            >
                                <option value="All">All Statuses</option>
                                <option value="Draft">Draft</option>
                                <option value="In Review">In Review</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </Select>
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                            <Filter className="h-4 w-4 mr-2" />
                            {filteredPackages.length} of {packages.length} packages
                        </div>
                    </div>
                </div>

                {/* Permit Packages */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h2 className="text-lg font-semibold text-gray-900">Permit Packages</h2>
                    </div>
                    <div className="divide-y divide-gray-200">
                        {filteredPackages.length > 0 ? (
                            filteredPackages.map(pkg => (
                                <PackageCard
                                    key={pkg.id}
                                    pkg={pkg}
                                    onClick={() => handlePackageSelect(pkg)}
                                />
                            ))
                        ) : (
                            <div className="px-6 py-12 text-center">
                                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <h3 className="text-lg font-medium text-gray-900 mb-2">No packages found</h3>
                                <p className="text-gray-500 mb-4">
                                    {searchTerm || statusFilter !== 'All' 
                                        ? 'Try adjusting your search or filters'
                                        : 'Get started by creating your first permit package'
                                    }
                                </p>
                                {!searchTerm && statusFilter === 'All' && (
                                    <Button onClick={() => setIsCreateModalOpen(true)}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        Create Package
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Create Package Modal */}
            <CreatePackageModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                onPackageCreate={onPackageCreate}
            />
        </div>
    );
};

/**
 * PackageDetailView Component
 * Displays detailed information about a specific permit package
 */
const PackageDetailView = ({ pkg, onBack, onDocumentUpload }) => {
    const [newDocument, setNewDocument] = useState('');
    const [checklist, setChecklist] = useState(pkg.checklist || []);



    // Update checklist when package changes
    useEffect(() => {
        setChecklist(pkg.checklist || []);
    }, [pkg.checklist]);

    const handleChecklistItemToggle = (itemId) => {
        setChecklist(prev => prev.map(item => 
            item.id === itemId 
                ? { ...item, completed: !item.completed }
                : item
        ));
    };

    const handleDocumentUpload = (e) => {
        e.preventDefault();
        
        if (newDocument.trim()) {
            const documentData = {
                id: Date.now(),
                name: newDocument,
                uploadedAt: new Date().toISOString()
            };
            
            onDocumentUpload(pkg.id, documentData);
            setNewDocument('');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <button
                        onClick={onBack}
                        className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ChevronRight className="h-4 w-4 rotate-180 mr-2" />
                        Back to Dashboard
                    </button>
                    <h1 className="text-3xl font-bold text-gray-900">Package Details</h1>
                </div>

                {/* Package Info */}
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <div>
                                <CardTitle>Package {pkg.id}</CardTitle>
                                <CardDescription>{pkg.propertyAddress}</CardDescription>
                                {pkg.permitType && (
                                    <p className="text-sm text-blue-600 font-medium mt-1">
                                        {pkg.permitType}
                                    </p>
                                )}
                            </div>
                            <Badge status={pkg.status}>{pkg.status}</Badge>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                            <div><strong className="text-gray-600">Customer:</strong> {pkg.customerName}</div>
                            <div><strong className="text-gray-600">County:</strong> {pkg.county}</div>
                            <div><strong className="text-gray-600">Created:</strong> {new Date(pkg.createdAt).toLocaleString()}</div>
                            <div><strong className="text-gray-600">Updated:</strong> {new Date(pkg.updatedAt).toLocaleString()}</div>
                        </div>
                        
                        {/* Customer Details */}
                        {(pkg.customerEmail || pkg.customerPhone) && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <h4 className="font-medium text-gray-900 mb-2">Customer Details</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    {pkg.customerEmail && (
                                        <div><strong className="text-gray-600">Email:</strong> {pkg.customerEmail}</div>
                                    )}
                                    {pkg.customerPhone && (
                                        <div><strong className="text-gray-600">Phone:</strong> {pkg.customerPhone}</div>
                                    )}
                                </div>
                            </div>
                        )}
                        
                        {/* Contractor Details */}
                        {(pkg.contractorName || pkg.contractorLicense || pkg.contractorAddress || pkg.contractorPhone) && (
                            <div className="mt-4 pt-4 border-t border-gray-200">
                                <h4 className="font-medium text-gray-900 mb-2">Contractor Details</h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    {pkg.contractorName && (
                                        <div><strong className="text-gray-600">Name:</strong> {pkg.contractorName}</div>
                                    )}
                                    {pkg.contractorLicense && (
                                        <div><strong className="text-gray-600">License:</strong> {pkg.contractorLicense}</div>
                                    )}
                                    {pkg.contractorAddress && (
                                        <div><strong className="text-gray-600">Address:</strong> {pkg.contractorAddress}</div>
                                    )}
                                    {pkg.contractorPhone && (
                                        <div><strong className="text-gray-600">Phone:</strong> {pkg.contractorPhone}</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Checklist */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Permit Checklist</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="space-y-3">
                            {checklist && checklist.map(item => (
                                <li key={item.id} className="flex items-center text-sm">
                                    <input 
                                        type="checkbox" 
                                        checked={item.completed} 
                                        onChange={() => handleChecklistItemToggle(item.id)}
                                        className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" 
                                    />
                                    <span className={`ml-2 ${item.completed ? 'line-through text-gray-500' : 'text-gray-800'}`}>
                                        {item.item}
                                    </span>
                                    {item.required && (
                                        <span className="ml-2 text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                            Required
                                        </span>
                                    )}
                                    {!item.required && (
                                        <span className="ml-2 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                                            Optional
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {(!checklist || checklist.length === 0) && (
                            <p className="text-center text-gray-500 py-4">No checklist items defined for this package.</p>
                        )}
                    </CardContent>
                </Card>

                {/* Documents */}
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle>Documents</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* Document Upload Form */}
                        <div className="flex gap-2 mb-4">
                            <Input
                                placeholder="Document name..."
                                value={newDocument}
                                onChange={(e) => {
                                    setNewDocument(e.target.value);
                                }}
                                className="flex-1"
                            />
                            
                            {/* Main Upload Button */}
                            <Button 
                                onClick={() => {
                                    if (newDocument.trim()) {
                                        handleDocumentUpload({ preventDefault: () => {} });
                                    }
                                }}
                                disabled={!newDocument.trim()}
                                className="px-4 py-2 bg-gray-900 text-white rounded hover:bg-gray-800 disabled:opacity-50 disabled:pointer-events-none"
                            >
                                <Upload className="h-4 w-4 mr-2" />
                                Upload Document
                            </Button>
                            
                            {/* Alternative Upload Button */}
                            <Button 
                                onClick={() => {
                                    if (newDocument.trim()) {
                                        handleDocumentUpload({ preventDefault: () => {} });
                                    }
                                }}
                                disabled={!newDocument.trim()}
                                variant="outline"
                            >
                                <Upload className="h-4 w-4 mr-2" />
                                Upload (Alternative)
                            </Button>
                        </div>
                        
                        {/* Upload Status */}
                        <div className="mb-4 text-sm text-gray-600">
                            {newDocument.trim() ? (
                                <span className="text-green-600">✓ Ready to upload: {newDocument}</span>
                            ) : (
                                <span className="text-gray-500">Enter a document name to upload</span>
                            )}
                        </div>
                        
                        <div className="space-y-2">
                            {pkg.documents && pkg.documents.map(doc => (
                                <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center gap-3">
                                        <FileText className="h-5 w-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{doc.name}</p>
                                            <p className="text-xs text-gray-500">
                                                Uploaded {new Date(doc.uploadedAt).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Button variant="outline" size="sm">
                                            <Download className="h-4 w-4 mr-1" />
                                            Download
                                        </Button>
                                        <Button variant="outline" size="sm">
                                            <Eye className="h-4 w-4 mr-1" />
                                            View
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {(!pkg.documents || pkg.documents.length === 0) && (
                                <p className="text-center text-gray-500 py-4">No documents uploaded yet.</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

/**
 * CountyChecklistModal Component
 * Allows admin users to edit the permit checklist for a specific county
 */
const CountyChecklistModal = ({ isOpen, onClose, county, checklist, onSave }) => {
    const [selectedPermitType, setSelectedPermitType] = useState('Mobile Home Permit');
    const [items, setItems] = useState([]);
    const [newItem, setNewItem] = useState('');

    // Update items when county or permit type changes
    useEffect(() => {
        if (county && selectedPermitType) {
            const countyData = COUNTY_CHECKLISTS[county];
            if (countyData && countyData[selectedPermitType]) {
                setItems([...countyData[selectedPermitType]]);
            } else {
                setItems([]);
            }
        }
    }, [county, selectedPermitType]);

    const handleAddItem = () => {
        if (newItem.trim()) {
            const newChecklistItem = {
                id: Date.now(),
                item: newItem.trim(),
                required: true
            };
            setItems([...items, newChecklistItem]);
            setNewItem('');
        }
    };

    const handleRemoveItem = (id) => {
        setItems(items.filter(item => item.id !== id));
    };

    const handleToggleRequired = (id) => {
        setItems(items.map(item => 
            item.id === id ? { ...item, required: !item.required } : item
        ));
    };

    const handleSave = () => {
        // Create updated county data structure
        const updatedCountyData = {
            ...COUNTY_CHECKLISTS[county],
            [selectedPermitType]: items
        };
        onSave(county, updatedCountyData);
        onClose();
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleAddItem();
        }
    };

    const permitTypes = ['Mobile Home Permit', 'Modular Home Permit'];

    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <CardTitle>Edit {county} County Checklist</CardTitle>
            <CardDescription>Manage the permit requirements for {county} County.</CardDescription>
            
            <div className="mt-6 space-y-4">
                {/* Permit Type Selector */}
                <div className="space-y-2">
                    <Label>Permit Type</Label>
                    <Select 
                        value={selectedPermitType} 
                        onChange={(e) => setSelectedPermitType(e.target.value)}
                    >
                        {permitTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </Select>
                </div>

                {/* Add new item */}
                <div className="flex gap-2">
                    <Input
                        placeholder="Add new checklist item..."
                        value={newItem}
                        onChange={(e) => setNewItem(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                    <Button onClick={handleAddItem} disabled={!newItem.trim()}>
                        Add
                    </Button>
                </div>

                {/* Existing items */}
                <div className="space-y-2 max-h-64 overflow-y-auto">
                    {items.map((item, index) => (
                        <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <span className="text-sm font-medium text-gray-700 min-w-[20px]">
                                {index + 1}.
                            </span>
                            <span className="flex-1 text-sm text-gray-800">
                                {item.item}
                            </span>
                            <div className="flex items-center gap-2">
                                <label className="flex items-center gap-2 text-xs text-gray-600">
                                    <input
                                        type="checkbox"
                                        checked={item.required}
                                        onChange={() => handleToggleRequired(item.id)}
                                        className="h-3 w-3 text-blue-600 border-gray-300 rounded"
                                    />
                                    Required
                                </label>
                                <Button
                                    variant="destructive"
                                    onClick={() => handleRemoveItem(item.id)}
                                    className="h-6 w-6 p-0 text-xs"
                                >
                                    <XIcon className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                {items.length === 0 && (
                    <p className="text-center text-gray-500 py-4">
                        No checklist items defined for {selectedPermitType} in {county} County.
                    </p>
                )}

                {/* Action buttons */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="outline" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button onClick={handleSave}>
                        Save Changes
                    </Button>
                </div>
            </div>
        </Modal>
    );
};

/**
 * Main App Component
 * This is the root component that manages the overall application state and routing.
 */
const App = () => {
    const { user, login, logout, loading: authLoading } = useAuth();
    const [currentTab, setCurrentTab] = useState('dashboard');
    const [packages, setPackages] = useState([]);
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    // Fetch packages from backend - only when user is authenticated
    const { 
        data: backendPackages = [], 
        loading: packagesLoading, 
        error: packagesError, 
        execute: fetchPackages 
    } = useApi(permitsAPI.getAll, { 
        initialData: [], 
        cacheKey: 'packages',
        onSuccess: (data) => {
            console.log('Packages fetched:', data);
        },
        onError: (err) => {
            console.error('Failed to fetch packages:', err);
        }
    });

    // Transform backend data to frontend format
    const transformedPackages = useMemo(() => {
        console.log('Backend packages:', backendPackages);
        if (!backendPackages || backendPackages.length === 0) {
            console.log('Using mock packages:', MOCK_PACKAGES);
            return MOCK_PACKAGES;
        }
        const transformed = transformBackendPackages(backendPackages);
        console.log('Transformed packages:', transformed);
        return transformed;
    }, [backendPackages]);

    // Update local packages state when backend data changes
    useEffect(() => {
        console.log('Setting packages to:', transformedPackages);
        setPackages(transformedPackages);
    }, [transformedPackages]);

    // Fetch packages on component mount only if user is authenticated
    useEffect(() => {
        if (user) {
            fetchPackages();
        }
    }, [fetchPackages, user]);

    const handlePackageCreate = (newPackage) => {
        console.log('Creating new package:', newPackage);
        setPackages(prev => [newPackage, ...prev]);
        setIsCreateModalOpen(false);
    };

    const handleDocumentUpload = (packageId, newDocument) => {
        // Update both the packages list and the selected package
        setPackages(prev => {
            const updated = prev.map(pkg => 
                pkg.id === packageId 
                    ? { ...pkg, documents: [...(pkg.documents || []), newDocument] }
                    : pkg
            );
            return updated;
        });
        
        // Also update the selected package so the UI reflects the change immediately
        setSelectedPackage(prev => {
            if (prev && prev.id === packageId) {
                const updated = { ...prev, documents: [...(prev.documents || []), newDocument] };
                return updated;
            }
            return prev;
        });
    };

    // Debug: Log when selectedPackage changes
    useEffect(() => {
        console.log('Selected package changed:', selectedPackage);
    }, [selectedPackage]);

    // Show loading while auth is initializing
    if (authLoading) {
        return <LoadingSpinner />;
    }

    // --- Render Logic ---

    if (!user) {
        return <LoginPage onLogin={login} />;
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navigation Header */}
            <nav className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <div className="flex items-center">
                            <h1 className="text-xl font-semibold text-gray-900">PermitPro</h1>
                        </div>
                        
                        {/* Navigation Tabs */}
                        <div className="flex space-x-1">
                            <button
                                onClick={() => setCurrentTab('dashboard')}
                                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                    currentTab === 'dashboard'
                                        ? 'bg-gray-100 text-gray-900'
                                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                Dashboard
                            </button>
                            {user.role === 'Admin' && (
                                <button
                                    onClick={() => setCurrentTab('counties')}
                                    className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                                        currentTab === 'counties'
                                            ? 'bg-gray-100 text-gray-900'
                                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                                    }`}
                                >
                                    County Management
                                </button>
                            )}
                        </div>

                        {/* User Menu */}
                        <div className="flex items-center space-x-4">
                            <span className="text-sm text-gray-700">
                                Welcome, {user.name || user.email} ({user.role})
                            </span>
                            <button
                                onClick={logout}
                                className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                                <LogOut className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            {currentTab === 'dashboard' && !selectedPackage && (
                <Dashboard
                    packages={packages}
                    onSelectPackage={setSelectedPackage}
                    onLogout={logout}
                    user={user}
                    onPackageCreate={handlePackageCreate}
                />
            )}
            
            {currentTab === 'counties' && user.role === 'Admin' && (
                <CountyManagement />
            )}

            {/* Package Detail View - Show instead of Dashboard when package is selected */}
            {currentTab === 'dashboard' && selectedPackage && (
                <PackageDetailView
                    pkg={selectedPackage}
                    onBack={() => setSelectedPackage(null)}
                    onDocumentUpload={handleDocumentUpload}
                />
            )}
        </div>
    );
};

export default App;