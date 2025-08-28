import React, { useState } from 'react';
import { FLORIDA_COUNTIES_DATA, FLORIDA_COUNTIES_LIST } from '../data/floridaCountiesComplete';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Label } from './ui/Label';
import { Select } from './ui/Select';
import { Modal } from './ui/Modal';
import { Search, Edit, Plus, X, Filter } from 'lucide-react';

/**
 * CountyManagement Component
 * Dedicated page for managing permit checklists for all 67 Florida counties
 */
const CountyManagement = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedPermitType, setSelectedPermitType] = useState('All');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedCounty, setSelectedCounty] = useState('');
    const [selectedPermitTypeForEdit, setSelectedPermitTypeForEdit] = useState('Mobile Home Permit');
    const [editingItems, setEditingItems] = useState([]);
    const [newItem, setNewItem] = useState('');
    const [countyData, setCountyData] = useState(FLORIDA_COUNTIES_DATA);

    // Debug: Log the county data to ensure it's loaded
    console.log('CountyManagement: FLORIDA_COUNTIES_DATA loaded:', FLORIDA_COUNTIES_DATA);
    console.log('CountyManagement: countyData state:', countyData);
    console.log('CountyManagement: FLORIDA_COUNTIES_LIST:', FLORIDA_COUNTIES_LIST);

    // Filter counties based on search and permit type
    const filteredCounties = FLORIDA_COUNTIES_LIST.filter(county => {
        const matchesSearch = county.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesPermitType = selectedPermitType === 'All' || 
            (countyData[county] && countyData[county][selectedPermitType]);
        return matchesSearch && matchesPermitType;
    });

    const permitTypes = ['All', 'Mobile Home Permit', 'Modular Home Permit'];

    const handleEditCounty = (county) => {
        setSelectedCounty(county);
        setSelectedPermitTypeForEdit('Mobile Home Permit');
        
        // Add error handling to prevent undefined access
        if (countyData[county] && countyData[county]['Mobile Home Permit']) {
            setEditingItems([...countyData[county]['Mobile Home Permit']]);
        } else {
            // Fallback to empty array if data is missing
            console.warn(`County data not found for ${county}, using empty checklist`);
            setEditingItems([]);
        }
        
        setIsModalOpen(true);
    };

    const handleAddItem = () => {
        if (newItem.trim()) {
            const newChecklistItem = {
                id: Date.now(),
                item: newItem.trim(),
                required: true
            };
            setEditingItems([...editingItems, newChecklistItem]);
            setNewItem('');
        }
    };

    const handleRemoveItem = (id) => {
        setEditingItems(editingItems.filter(item => item.id !== id));
    };

    const handleToggleRequired = (id) => {
        setEditingItems(editingItems.map(item => 
            item.id === id ? { ...item, required: !item.required } : item
        ));
    };

    const handleSaveChanges = () => {
        const updatedCountyData = {
            ...countyData,
            [selectedCounty]: {
                ...countyData[selectedCounty],
                [selectedPermitTypeForEdit]: editingItems
            }
        };
        setCountyData(updatedCountyData);
        setIsModalOpen(false);
    };

    const handlePermitTypeChange = (permitType) => {
        setSelectedPermitTypeForEdit(permitType);
        if (countyData[selectedCounty] && countyData[selectedCounty][permitType]) {
            setEditingItems([...countyData[selectedCounty][permitType]]);
        } else {
            // Fallback to empty array if data is missing
            console.warn(`Permit type data not found for ${selectedCounty} - ${permitType}, using empty checklist`);
            setEditingItems([]);
        }
    };

    const getCountyStats = (county) => {
        const data = countyData[county];
        if (!data) return { totalItems: 0, totalRequired: 0, permitTypes: 0 };
        
        const permitTypes = Object.keys(data).length;
        const totalItems = Object.values(data).flat().length;
        const totalRequired = Object.values(data).flat().filter(item => item.required).length;
        
        return { totalItems, totalRequired, permitTypes };
    };

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">County Management</h1>
                    <p className="text-gray-600 mt-2">
                        Manage permit checklists for all 67 Florida counties
                    </p>
                </div>

                {/* Search and Filters */}
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input
                                placeholder="Search counties..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                        <div>
                            <Select
                                value={selectedPermitType}
                                onChange={(e) => setSelectedPermitType(e.target.value)}
                            >
                                {permitTypes.map(type => (
                                    <option key={type} value={type}>{type}</option>
                                ))}
                            </Select>
                        </div>
                        <div className="text-sm text-gray-500 flex items-center">
                            <Filter className="h-4 w-4 mr-2" />
                            {filteredCounties.length} of {FLORIDA_COUNTIES_LIST.length} counties
                        </div>
                    </div>
                </div>

                {/* Counties Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredCounties.map(county => {
                        const stats = getCountyStats(county);
                        const hasData = countyData[county] && Object.keys(countyData[county]).length > 0;
                        
                        return (
                            <Card key={county} className="hover:shadow-md transition-shadow">
                                <CardHeader className="pb-3">
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="text-lg">{county}</CardTitle>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEditCounty(county)}
                                            className="text-xs px-2 py-1"
                                        >
                                            <Edit className="h-3 w-3 mr-1" />
                                            Edit
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent className="pt-0">
                                    {hasData ? (
                                        <div className="space-y-2">
                                            <div className="text-sm text-gray-600">
                                                <p className="font-medium text-gray-700">Permit Types:</p>
                                                <ul className="text-xs text-gray-600 mt-1 space-y-1">
                                                    {Object.keys(countyData[county]).map(permitType => {
                                                        const itemCount = countyData[county][permitType].length;
                                                        const requiredCount = countyData[county][permitType].filter(item => item.required).length;
                                                        return (
                                                            <li key={permitType} className="flex justify-between">
                                                                <span className="truncate">{permitType}</span>
                                                                <span className="text-gray-500 ml-2">
                                                                    {itemCount} ({requiredCount})
                                                                </span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                            <div className="pt-2 border-t border-gray-200">
                                                <p className="text-xs text-gray-500">
                                                    Total: {stats.totalItems} items, {stats.totalRequired} required
                                                </p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-4">
                                            <p className="text-sm text-gray-500">No checklist data</p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleEditCounty(county)}
                                                className="mt-2 text-xs"
                                            >
                                                <Plus className="h-3 w-3 mr-1" />
                                                Add Data
                                            </Button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                {/* Edit Modal */}
                <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
                    <CardTitle>Edit {selectedCounty} County Checklist</CardTitle>
                    <CardDescription>
                        Manage the permit requirements for {selectedCounty} County.
                    </CardDescription>
                    
                    <div className="mt-6 space-y-4">
                        {/* Permit Type Selector */}
                        <div className="space-y-2">
                            <Label>Permit Type</Label>
                            <Select 
                                value={selectedPermitTypeForEdit} 
                                onChange={(e) => handlePermitTypeChange(e.target.value)}
                            >
                                {['Mobile Home Permit', 'Modular Home Permit'].map(type => (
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
                                onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
                            />
                            <Button onClick={handleAddItem} disabled={!newItem.trim()}>
                                Add
                            </Button>
                        </div>

                        {/* Existing items */}
                        <div className="space-y-2 max-h-64 overflow-y-auto">
                            {editingItems.map((item, index) => (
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
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {editingItems.length === 0 && (
                            <p className="text-center text-gray-500 py-4">
                                No checklist items defined for {selectedPermitTypeForEdit} in {selectedCounty} County.
                            </p>
                        )}

                        {/* Action buttons */}
                        <div className="flex justify-end gap-2 pt-4 border-t">
                            <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                                Cancel
                            </Button>
                            <Button onClick={handleSaveChanges}>
                                Save Changes
                            </Button>
                        </div>
                    </div>
                </Modal>
            </div>
        </div>
    );
};

export default CountyManagement;
