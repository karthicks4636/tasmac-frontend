import React, { useState, useEffect } from "react";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

const FL2FL3Filter = ({ onFilterChange, datesReady }) => {
    const [fl2fl3Types, setFl2fl3Types] = useState([]);
    const [fl2fl3Names, setFl2fl3Names] = useState([]);
    const [selectedType, setSelectedType] = useState("0");
    const [selectedName, setSelectedName] = useState("0");
    const [loadingTypes, setLoadingTypes] = useState(false);
    const [loadingNames, setLoadingNames] = useState(false);
    const [error, setError] = useState("");

    // Fetch FL2FL3 Types on component mount
    useEffect(() => {
        const fetchTypes = async () => {
            setLoadingTypes(true);
            setError("");
            try {
                console.log("Fetching FL2FL3 types (API 216)...");
                const data = await fetchDynamicData(216);
                console.log("FL2FL3 Types API Response:", data);
                
                if (data && data.data && Array.isArray(data.data)) {
                    let typesData = [];
                    
                    // Extract data from response
                    if (data.data[0] && Array.isArray(data.data[0])) {
                        typesData = data.data[0];
                    } else if (data.data[1] && Array.isArray(data.data[1])) {
                        typesData = data.data[1];
                    } else if (Array.isArray(data.data)) {
                        typesData = data.data.filter(item => item && typeof item === 'object');
                    }
                    
                    console.log("Extracted types data:", typesData);
                    
                    if (Array.isArray(typesData) && typesData.length > 0) {
                        // Map data to format expected by GenericDropdown
                        const formattedTypes = typesData
                            .filter(item => item && typeof item === 'object')
                            .map(item => {
                                // Try different property names
                                const typeValue = item.fl2fl3_Type || item.type || item.value || item.id || item.code || "";
                                const typeLabel = item.fl2fl3_Type || item.type || item.label || item.name || item.typeName || typeValue || "N/A";
                                
                                return {
                                    fl2fl3Type: typeValue.toString(),
                                    fl2fl3TypeName: typeLabel.toString()
                                };
                            })
                            .filter(item => item.fl2fl3Type && item.fl2fl3Type.trim() !== "");
                        
                        // Add "All Types" option at the beginning
                        const allTypesOption = { 
                            fl2fl3Type: "0", 
                            fl2fl3TypeName: "All Types" 
                        };
                        const finalTypes = [allTypesOption, ...formattedTypes];
                        
                        console.log("Final types for dropdown:", finalTypes);
                        setFl2fl3Types(finalTypes);
                        
                    } else {
                        setError("No types data found in API response");
                        console.error("Empty or invalid types data:", typesData);
                    }
                } else {
                    setError("Invalid response from types API");
                    console.error("Invalid API response:", data);
                }
            } catch (error) {
                console.error("Error fetching FL2FL3 types:", error);
                setError(`Failed to load FL2FL3 types: ${error.message}`);
            } finally {
                setLoadingTypes(false);
            }
        };

        fetchTypes();
    }, []);

    // Fetch FL2FL3 Names when type is selected
    useEffect(() => {
        if (selectedType && selectedType !== "0") {
            const fetchNames = async () => {
                setLoadingNames(true);
                setFl2fl3Names([]); // Clear previous names
                setSelectedName("0"); // Reset to "All Names"
                setError("");
                
                try {
                    console.log("Fetching FL2FL3 names for type:", selectedType);
                    const selectedParam = {
                        p_type: selectedType
                    };
                    
                    const data = await fetchDynamicData(217, selectedParam);
                    console.log("FL2FL3 Names API Response:", data);
                    
                    if (data && data.data && Array.isArray(data.data)) {
                        let namesData = [];
                        
                        // Extract data from response
                        if (data.data[0] && Array.isArray(data.data[0])) {
                            namesData = data.data[0];
                        } else if (data.data[1] && Array.isArray(data.data[1])) {
                            namesData = data.data[1];
                        } else if (Array.isArray(data.data)) {
                            namesData = data.data.filter(item => item && typeof item === 'object');
                        }
                        
                        console.log("Extracted names data:", namesData);
                        
                        if (Array.isArray(namesData) && namesData.length > 0) {
                            // Map data to format expected by GenericDropdown
                            const formattedNames = namesData
                                .filter(item => item && typeof item === 'object')
                                .map(item => {
                                    // Try different property names
                                    const nameValue = item.pk_fl2fl3 || item.id || item.value || item.fl2fl3Id || item.code || "";
                                    const nameLabel = item.fl2fl3_Name || item.name || item.label || item.itemName || nameValue || "N/A";
                                    
                                    return {
                                        fl2fl3Id: nameValue.toString(),
                                        fl2fl3Name: nameLabel.toString()
                                    };
                                })
                                .filter(item => item.fl2fl3Id && item.fl2fl3Id.trim() !== "");
                            
                            // Add "All Names" option at the beginning
                            const allNamesOption = { 
                                fl2fl3Id: "0", 
                                fl2fl3Name: "All Names" 
                            };
                            const finalNames = [allNamesOption, ...formattedNames];
                            
                            console.log("Final names for dropdown:", finalNames);
                            setFl2fl3Names(finalNames);
                            
                        } else {
                            setError(`No names data found for type: ${selectedType}`);
                            console.error("Empty or invalid names data:", namesData);
                        }
                    } else {
                        setError("Invalid response from names API");
                        console.error("Invalid API response:", data);
                    }
                } catch (error) {
                    console.error("Error fetching FL2FL3 names:", error);
                    setError(`Failed to load FL2FL3 names: ${error.message}`);
                } finally {
                    setLoadingNames(false);
                }
            };

            fetchNames();
        } else {
            // If "All Types" is selected, clear names
            setFl2fl3Names([]);
            setSelectedName("0");
        }
    }, [selectedType]);

    // Notify parent when selection changes and dates are ready
    useEffect(() => {
        if (datesReady && selectedType && selectedName) {
            console.log("FL2FL3 Filter - Sending to parent:", {
                fl2fl3Type: selectedType,
                fl2fl3Id: selectedName
            });
            
            if (onFilterChange) {
                onFilterChange({
                    fl2fl3Type: selectedType,
                    fl2fl3Id: selectedName
                });
            }
        }
    }, [selectedType, selectedName, datesReady]);

    const handleTypeSelection = (values) => {
        console.log("Type selected:", values);
        if (values && values.value !== undefined) {
            setSelectedType(values.value.toString());
            
            // If "All Types" is selected, send to parent immediately
            if (values.value === "0") {
                onFilterChange({
                    fl2fl3Type: "0",
                    fl2fl3Id: "0"
                });
            }
        }
    };

    const handleNameSelection = (values) => {
        console.log("Name selected:", values);
        if (values && values.value !== undefined) {
            setSelectedName(values.value.toString());
        }
    };

    return (
        <div className="box mt-4" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
            <div className="py-4 flex justify-between items-center box-body flex-wrap gap-2">
                <div className="flex flex-wrap justify-between items-center gap-y-2">
                    {/* FL2FL3 Type - Original Style */}
                    <div className="flex flex-wrap">
                        <div className="p-2 w-50 flex justify-end"
                            style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                        >
                            <h5 className="font-bold select-none">FL2FL3 Type:</h5>
                        </div>
                        <div className="flex-1 min-w-48 mr-2">
                            {loadingTypes ? (
                                <div className="flex items-center justify-center h-10 border rounded border-gray-300">
                                    <span className="text-gray-500">Loading types...</span>
                                </div>
                            ) : fl2fl3Types.length > 0 ? (
                                <GenericDropdown
                                    classProp="w-full"
                                    data={fl2fl3Types}
                                    valueKey="fl2fl3Type"
                                    labelKey="fl2fl3TypeName"
                                    placeholder="--Select FL2FL3 Type--"
                                    onSelectionChange={handleTypeSelection}
                                    defaultValue={selectedType}
                                />
                            ) : (
                                <div className="flex items-center justify-center h-10 border rounded border-gray-300">
                                    <span className="text-gray-500">No types available</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* FL2FL3 Name - Only show when a type is selected (not "All Types") */}
                    {selectedType && selectedType !== "0" && (
                        <div className="flex flex-wrap">
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">FL2FL3 Name:</h5>
                            </div>
                            <div className="flex-1 min-w-48 mr-2">
                                {loadingNames ? (
                                    <div className="flex items-center justify-center h-10 border rounded border-gray-300">
                                        <span className="text-gray-500">Loading names...</span>
                                    </div>
                                ) : fl2fl3Names.length > 0 ? (
                                    <GenericDropdown
                                        classProp="w-full"
                                        data={fl2fl3Names}
                                        valueKey="fl2fl3Id"
                                        labelKey="fl2fl3Name"
                                        placeholder="--Select FL2FL3 Name--"
                                        onSelectionChange={handleNameSelection}
                                        defaultValue={selectedName}
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-10 border rounded border-gray-300">
                                        <span className="text-gray-500">No names available</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
            
            {error && (
                <div className="px-4 pb-2">
                    <div className="text-red-600 text-sm bg-red-50 p-2 rounded">
                        {error}
                    </div>
                </div>
            )}
        </div>
    );
};

export default FL2FL3Filter;