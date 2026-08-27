import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect, useRef } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterRegionDistrictShopSubmitAll from "./filter-region-district-shop-submit-all";
import FilterRegionDistrictShopSubmitSrm from "./filter-region-district-shop-submit-srm";
import FilterRegionDistrictShopSubmitDm from "./filter-region-district-shop-submit-dm";
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterRegionDistrictShopSubmitIndex = ({ onFilterChange, loading, handleCancelFetch, onAutoSubmitComplete }) => {
    const [srmId, setSrmId] = useState([]);
    const [SrmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("");
    const [validationError, setValidationError] = useState("");
    const hasAutoSubmitted = useRef(false);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('srmId');
            setSrmId(Number(id));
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

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('dmId');
            setDmId(Number(id));
            const name = localStorage.getItem("dmName");
            setDistrictName(name);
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

    // Auto-submit default filters on component mount
    useEffect(() => {
        if (!hasAutoSubmitted.current) {
            console.log("Auto-submitting default filters");
            // Set a default status if none is selected
            const defaultStatus = "All Status";
            setSelectedStatus(defaultStatus);
            onFilterChange({
                selectedStatus: defaultStatus
            });
            hasAutoSubmitted.current = true;
        }
    }, [onFilterChange]);

    const handleSubmit = (values) => {
        // Validate that a status is selected
        if (!selectedStatus) {
            setValidationError("Please select a status");
            return;
        }
        
        console.log("Index filter values: ", values);
        setValidationError("");
        
        // Create filter object with only the provided values
        const filterData = {
            selectedStatus: values.selectedStatus || selectedStatus,
        };
        
        // Only add region, district, and shop if they have values
        if (values.selectedRegion) filterData.selectedRegion = values.selectedRegion;
        if (values.selectedDistrict) filterData.selectedDistrict = values.selectedDistrict;
        if (values.selectedShopNo) filterData.selectedShopNo = values.selectedShopNo;
        
        onFilterChange(filterData);
    };

    const handleStatusChange = (selectedOption) => {
        const statusValue = selectedOption.value || "";
        setSelectedStatus(statusValue);
        setValidationError(""); // Clear validation error when user selects a status
        
        // Immediately apply status filter when changed
        onFilterChange({
            selectedStatus: statusValue
        });
    };

    return (
        <div>
            {/* Status filter dropdown at the top level - minimized version */}
            <div className="box box-body mb-4" style={{ 
                border: validationError ? "1px solid #3b82f6" : "none", 
                boxShadow: "1px 1px 6px rgba(0, 0, 0, 0.1)",
                padding: "12px 16px"
            }}>
                <div className="flex flex-col md:flex-row items-center gap-3">
                    <div className="flex items-center gap-2">
                        <AdsClickRoundedIcon className="text-blue-500" style={{ fontSize: '18px' }} />
                        <span className="font-medium text-gray-700 text-sm">Status:</span>
                    </div>
                    
                    {/* Radio button style status selection */}
                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1 cursor-pointer">
                            <input
                                type="radio"
                                name="status"
                                value="All Status"
                                checked={selectedStatus === "All Status"}
                                onChange={(e) => handleStatusChange({value: e.target.value})}
                                className="w-3.5 h-3.5 text-blue-600"
                                style={{ appearance: "none", WebkitAppearance: "none", 
                                         backgroundColor: selectedStatus === "All Status" ? "#3b82f6" : "white",
                                         border: selectedStatus === "All Status" ? "none" : "1px solid #d1d5db",
                                         borderRadius: "50%", width: "16px", height: "16px" }}
                            />
                            <span className="text-gray-700 text-sm">All Status</span>
                        </label>
                        
                        <label className="flex items-center gap-1 cursor-pointer">
                            <input
                                type="radio"
                                name="status"
                                value="Active"
                                checked={selectedStatus === "Active"}
                                onChange={(e) => handleStatusChange({value: e.target.value})}
                                className="w-3.5 h-3.5 text-blue-600"
                                style={{ appearance: "none", WebkitAppearance: "none", 
                                         backgroundColor: selectedStatus === "Active" ? "#3b82f6" : "white",
                                         border: selectedStatus === "Active" ? "none" : "1px solid #d1d5db",
                                         borderRadius: "50%", width: "16px", height: "16px" }}
                            />
                            <span className="text-gray-700 text-sm">Active</span>
                        </label>
                        
                        <label className="flex items-center gap-1 cursor-pointer">
                            <input
                                type="radio"
                                name="status"
                                value="Inactive"
                                checked={selectedStatus === "Inactive"}
                                onChange={(e) => handleStatusChange({value: e.target.value})}
                                className="w-3.5 h-3.5 text-blue-600"
                                style={{ appearance: "none", WebkitAppearance: "none", 
                                         backgroundColor: selectedStatus === "Inactive" ? "#3b82f6" : "white",
                                         border: selectedStatus === "Inactive" ? "none" : "1px solid #d1d5db",
                                         borderRadius: "50%", width: "16px", height: "16px" }}
                            />
                            <span className="text-gray-700 text-sm">Inactive</span>
                        </label>
                    </div>
                </div>
                {validationError && (
                    <p className="text-blue-600 text-xs mt-2 ml-8 flex items-center gap-1">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        {validationError}
                    </p>
                )}
            </div>

            {srmId === 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitAll
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                    selectedStatus={selectedStatus}
                    onAutoSubmitComplete={onAutoSubmitComplete}
                />
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitSrm
                    srmId={srmId}
                    srmName={SrmName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                    selectedStatus={selectedStatus}
                    onAutoSubmitComplete={onAutoSubmitComplete}
                />
            ) : null}

            {srmId === 0 && dmId > 0? (
                <FilterRegionDistrictShopSubmitDm
                    dmId={dmId}
                    dmName={districtName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                    selectedStatus={selectedStatus}
                    onAutoSubmitComplete={onAutoSubmitComplete}
                />
            ) : null}
        </div>
    );
};

export default FilterRegionDistrictShopSubmitIndex;
