import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterRegionDepotStatus = ({ onFilterChange, loading, handleCancelFetch, handleRefresh }) => {
    const [initialLoad, setInitialLoad] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [error, setError] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
    const [depots, setDepots] = useState([]);
    const [selectedDepot, setSelectedDepot] = useState(null);
    
    // New state variables for SRM and Depot from localStorage
    const [srmId, setSrmId] = useState(null);
    const [srmName, setSrmName] = useState(null);
    const [depotId, setDepotId] = useState(null);
    const [depotName, setDepotName] = useState(null);
    const [regionDropdownData, setRegionDropdownData] = useState([]);
    
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");
    
    // Modified status options to pass numeric values
    const statusOptions = [
        { value: 0, label: "Active" },    // Active = 0
        { value: 1, label: "Inactive" }   // Inactive = 1
    ];

    // Fetch SRM data from localStorage
    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('srmId');
            setSrmId(id ? Number(id) : null);
            const name = localStorage.getItem("srmName");
            setSrmName(name);
            if (id && name) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    // Fetch Depot data from localStorage
    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('depotId');
            setDepotId(id ? Number(id) : null);
            const name = localStorage.getItem("depotName");
            setDepotName(name);
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        // Enable submit only when all filters are selected
        const allFiltersSelected = selectedRegion !== null && selectedDepot !== null && selectedStatus !== null;
        setIsSubmitDisabled(!allFiltersSelected);
        
        if (initialLoad && allFiltersSelected) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedRegion, selectedDepot, selectedStatus]);

    // Fetch regions for the dropdown
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await fetchDynamicData(9);
                if (data.data) {
                    setRegionDropdownData(data.data);
                    
                    // If we have srmId from localStorage and it exists in the dropdown data, auto-select it
                    if (srmId && srmId > 0 && data.data.some(region => region.regionId === srmId)) {
                        setSelectedRegion(srmId);
                        
                        // Check if all filters are selected after auto-selection
                        const allFiltersSelected = srmId !== null && selectedDepot !== null && selectedStatus !== null;
                        setIsSubmitDisabled(!allFiltersSelected);
                    }
                } else if (data.response && data.status === false) {
                    console.error("region dropdown error:", data?.response?.data);
                } else {
                    console.error("region dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch regions.");
                console.log(error);
            }
        };
        fetchData();
    }, [srmId]); // Add srmId dependency for auto-selection

    // Fetch depots based on selected region
    useEffect(() => {
        const fetchDepots = async () => {
            if (selectedRegion !== null) {
                try {
                    const params = { p_srmId: selectedRegion };
                    const data = await fetchDynamicData(154, params);
                    if (data.data) {
                        setDepots(data.data);
                        
                        // If we have depotId from localStorage and it matches one of the depots, auto-select it
                        if (depotId && depotId > 0 && data.data.some(depot => depot.depotId === depotId)) {
                            setSelectedDepot(depotId);
                            
                            // Check if all filters are selected after auto-selection
                            const allFiltersSelected = selectedRegion !== null && depotId !== null && selectedStatus !== null;
                            setIsSubmitDisabled(!allFiltersSelected);
                        }
                    } else {
                        setError(data.message || "Failed to fetch depots");
                    }
                } catch (error) {
                    console.error("Error fetching depots:", error);
                    setError("Error fetching depots");
                }
            } else {
                setDepots([]);
            }
        };
        fetchDepots();
    }, [selectedRegion, depotId]); // Keep depotId dependency for auto-selection

    const handleSubmit = () => {
        setSubmitButtonText("Refresh");
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDepot: selectedDepot,
            selectedStatus: selectedStatus,
            // Include localStorage values in the filter change
            srmId: srmId,
            srmName: srmName,
            depotId: depotId,
            depotName: depotName
        });
    };

    const handleRegionSelection = (value) => {
        setSelectedRegion(value.value);
        setSelectedDepot(null);
        setDepots([]);
        setSubmitButtonText("Submit");
        // Only enable if all other filters are selected
        const allFiltersSelected = value.value !== null && selectedDepot !== null && selectedStatus !== null;
        setIsSubmitDisabled(!allFiltersSelected);
    };

    const handleDepotSelection = (value) => {
        setSelectedDepot(value.value);
        setSubmitButtonText("Submit");
        // Enable submit only when all filters are selected
        const allFiltersSelected = selectedRegion !== null && value.value !== null && selectedStatus !== null;
        setIsSubmitDisabled(!allFiltersSelected);
    };

    const handleStatusSelection = (value) => {
        setSelectedStatus(value.value);
        setSubmitButtonText("Submit");
        // Enable submit only when all filters are selected
        const allFiltersSelected = selectedRegion !== null && selectedDepot !== null && value.value !== null;
        setIsSubmitDisabled(!allFiltersSelected);
    };

    return (
        <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
            <div className="py-4 flex justify-between items-center box-body flex-wrap gap-2">
                <div className="flex flex-wrap justify-start items-center gap-y-2">
                    {/* Display SRM info if available */}
                    {srmName && (
                        <div className="flex items-center flex-wrap">
                            <div className="p-2 bg-gray-100 rounded">
                                <span className="font-semibold">SRM: </span>
                                <span>{srmName}</span>
                            </div>
                        </div>
                    )}

                    {/* Display Depot info if available */}
                    {depotName && (
                        <div className="flex items-center flex-wrap">
                            <div className="p-2 bg-gray-100 rounded">
                                <span className="font-semibold">Depot: </span>
                                <span>{depotName}</span>
                            </div>
                        </div>
                    )}

                    {/* Region Dropdown */}
                    {regionDropdownData.length > 0 && (
                        <div className="flex items-center flex-wrap">
                            <div className="flex-1 min-w-40 mr-2">
                                <GenericDropdown
                                    classProp={`w-full`}
                                    data={regionDropdownData}
                                    valueKey="regionId"
                                    labelKey="regionName"
                                    placeholder="Select Region"
                                    onSelectionChange={handleRegionSelection}
                                    value={selectedRegion ? { 
                                        value: selectedRegion, 
                                        label: regionDropdownData.find(region => region.regionId === selectedRegion)?.regionName 
                                    } : null}
                                />
                            </div>
                        </div>
                    )}

                    {/* Depot Dropdown */}
                    {selectedRegion !== null && depots.length > 0 && (
                        <div className="flex items-center flex-wrap">
                            <div className="flex-1 min-w-40 mr-2">
                                <GenericDropdown
                                    classProp={`w-full`}
                                    data={depots}
                                    valueKey="depotId"
                                    labelKey="depotName"
                                    placeholder="Select Depot"
                                    onSelectionChange={handleDepotSelection}
                                    value={selectedDepot ? { 
                                        value: selectedDepot, 
                                        label: depots.find(depot => depot.depotId === selectedDepot)?.depotName 
                                    } : null}
                                />
                            </div>
                        </div>
                    )}

                    {/* Status Dropdown */}
                    <div className="flex items-center flex-wrap">
                        <div className="flex-1 min-w-40 mr-2">
                            <GenericDropdown
                                classProp={`w-full`}
                                data={statusOptions}
                                valueKey="value"
                                labelKey="label"
                                placeholder="Select Status"
                                onSelectionChange={handleStatusSelection}
                                value={selectedStatus ? { 
                                    value: selectedStatus, 
                                    label: statusOptions.find(status => status.value === selectedStatus)?.label 
                                } : null}
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {submitButtonText === "Refresh" ? (
                            <MultiColorButton
                                id="buttonRefresh"
                                label="Refresh"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={<RefreshRoundedIcon />}
                            />
                        ) : (
                            <MultiColorButton
                                id="buttonSubmit"
                                label="Submit"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={<AdsClickRoundedIcon />}
                            />
                        )}
                        {loading &&
                            <MultiColorButton
                                id="CancelSubmit"
                                label="Cancel"
                                buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                onClick={handleCancelFetch}
                                disabled={!loading}
                                icon={<CancelIcon />}
                            />
                        }
                    </div>
                </div>
            </div>
            {errorMessage && (
                <div className="select-none">
                    <Alert severity="error">{errorMessage}</Alert>
                </div>
            )}
        </div>
    );
};

export default FilterRegionDepotStatus;
