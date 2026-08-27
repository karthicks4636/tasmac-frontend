import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import { DatePicker } from "@mui/x-date-pickers";
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

const FilterRegionDistrictDateSubmit = ({ onFilterChange, loading, handleCancelFetch, onExcelDownload, isDownloading }) => {
    const [selectedDate, setSelectedDate] = useState(() => {
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [error, setError] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
    const [districts, setDistricts] = useState([]);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [srmId, setSrmId] = useState([]);
    const [selectedRegion, setSelectedRegion] = useState(null);
    
    // Get user's srmId and dmId from localStorage
    const [userSrmId, setUserSrmId] = useState(null);
    const [userDmId, setUserDmId] = useState(null);
    const [userSrmName, setUserSrmName] = useState("");
    const [userDmName, setUserDmName] = useState("");

    // Fetch user's srmId and dmId from localStorage
    useEffect(() => {
        let intervalId;
        const fetchUserData = async () => {
            const srmId = localStorage.getItem('srmId');
            const dmId = localStorage.getItem('dmId');
            const srmName = localStorage.getItem("srmName");
            const dmName = localStorage.getItem("dmName");
            
            setUserSrmId(Number(srmId));
            setUserDmId(Number(dmId));
            setUserSrmName(srmName || "");
            setUserDmName(dmName || "");
            
            if (srmId && dmId) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        fetchUserData();
        intervalId = setInterval(fetchUserData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        // Enable download only when all filters are selected
        const allFiltersSelected = selectedDate && selectedRegion !== null && selectedDistrict !== null;
        setIsSubmitDisabled(!allFiltersSelected);
        
        if (initialLoad && allFiltersSelected) {
            handleDownload();
            setInitialLoad(false);
        }
    }, [selectedDate, selectedRegion, selectedDistrict]);

    // Fetch regions for the dropdown (only if user has access to all regions)
    useEffect(() => {
        const fetchData = async () => {
            // If user has specific srmId, pre-select that region
            if (userSrmId > 0) {
                setSelectedRegion(userSrmId);
                return;
            }
            
            try {
                const data = await fetchDynamicData(9);
                if (data.data) {
                    setSrmId(data.data);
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
        
        if (userSrmId !== null && userDmId !== null) {
            fetchData();
        }
    }, [userSrmId, userDmId]);

    // Fetch districts based on selected region
    useEffect(() => {
        const fetchDistricts = async () => {
            if (selectedRegion !== null) {
                try {
                    // If user has specific dmId, pre-select that district
                    if (userDmId > 0) {
                        setSelectedDistrict(userDmId);
                        return;
                    }
                    
                    const params = { p_regionId: selectedRegion };
                    const data = await fetchDynamicData(8, params);
                    if (data.data) {
                        setDistricts(data.data);
                    } else {
                        setError(data.message || "Failed to fetch districts");
                    }
                } catch (error) {
                    console.error("Error fetching districts:", error);
                    setError("Error fetching districts");
                }
            } else {
                setDistricts([]);
                setSelectedDistrict(null);
            }
        };
        
        if (selectedRegion !== null) {
            fetchDistricts();
        }
    }, [selectedRegion, userDmId]);

    // Auto-select user's region and district on component mount
    useEffect(() => {
        if (userSrmId > 0) {
            setSelectedRegion(userSrmId);
        }
        if (userDmId > 0) {
            setSelectedDistrict(userDmId);
        }
    }, [userSrmId, userDmId]);

    const checkIfDateIsInFuture = (date) => {
        const today = new Date();
        const isFuture = new Date(date) > today;

        if (isFuture) {
            setIsSubmitDisabled(true);
            setErrorMessage("Selected date cannot be in the future.");
        } else {
            // Only enable if all other filters are selected
            const allFiltersSelected = date && selectedRegion !== null && selectedDistrict !== null;
            setIsSubmitDisabled(!allFiltersSelected);
            setErrorMessage("");
        }
    };

    const handleDateChange = (date) => {
        setSelectedDate(date);
        checkIfDateIsInFuture(date);
    };

    const handleDownload = async () => {
        const formatDate = (date) => {
            return date.toISOString().split("T")[0];
        };
        
        const filters = {
            selectedDate: formatDate(selectedDate),
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
        };
        
        // Call parent to update filters first
        onFilterChange(filters);
        
        // Then trigger Excel download
        await onExcelDownload(filters);
    };

    const handleRegionSelection = (value) => {
        setSelectedRegion(value.value);
        setSelectedDistrict(null);
        setDistricts([]);
        // Only enable if all other filters are selected
        const allFiltersSelected = selectedDate && value.value !== null && selectedDistrict !== null;
        setIsSubmitDisabled(!allFiltersSelected);
    };

    const handleDistrictSelection = (value) => {
        setSelectedDistrict(value.value);
        // Enable download only when all filters are selected
        const allFiltersSelected = selectedDate && selectedRegion !== null && value.value !== null;
        setIsSubmitDisabled(!allFiltersSelected);
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="py-4 flex justify-between items-center box-body flex-wrap gap-2">
                    <div className="flex flex-wrap justify-start items-center gap-y-2">
                        {/* Single Date Picker */}
                        <div className="flex items-center flex-wrap">
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">Date:</h5>
                            </div>
                            <div className="flex-1 min-w-40 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={selectedDate ? dayjs(selectedDate) : null}
                                    onChange={handleDateChange}
                                    format="DD/MM/YYYY"
                                    shouldDisableDate={(date) => {
                                        const today = dayjs();
                                        return dayjs(date).isAfter(today);
                                    }}
                                />
                            </div>
                        </div>

                        {/* Region Dropdown - Only show if user has access to all regions */}
                        {userSrmId === 0 && srmId.length > 0 && (
                            <div className="flex items-center flex-wrap">
                                <div className="flex-1 min-w-40 mr-2">
                                    <GenericDropdown
                                        classProp={`w-full`}
                                        data={srmId}
                                        valueKey="regionId"
                                        labelKey="regionName"
                                        placeholder="Select Region"
                                        onSelectionChange={handleRegionSelection}
                                        value={selectedRegion ? { value: selectedRegion, label: srmId.find(region => region.regionId === selectedRegion)?.regionName } : null}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Show user's region if they have specific access */}
                        {userSrmId > 0 && (
                            <div className="flex items-center flex-wrap">
                                <div className="p-2 border rounded bg-gray-50 mr-2">
                                    <span className="font-bold">Region: </span>
                                    {userSrmName}
                                </div>
                            </div>
                        )}

                        {/* District Dropdown - Only show if user has access to all districts */}
                        {userDmId === 0 && selectedRegion !== null && districts.length > 0 && (
                            <div className="flex items-center flex-wrap">
                                <div className="flex-1 min-w-40 mr-2">
                                    <GenericDropdown
                                        classProp={`w-full`}
                                        data={districts}
                                        valueKey="districtId"
                                        labelKey="districtName"
                                        placeholder="Select District"
                                        onSelectionChange={handleDistrictSelection}
                                        value={selectedDistrict ? { value: selectedDistrict, label: districts.find(district => district.districtId === selectedDistrict)?.districtName } : null}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Show user's district if they have specific access */}
                        {userDmId > 0 && (
                            <div className="flex items-center flex-wrap">
                                <div className="p-2 border rounded bg-gray-50 mr-2">
                                    <span className="font-bold">District: </span>
                                    {userDmName}
                                </div>
                            </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonDownload"
                                label={isDownloading ? "Downloading..." : "Download Excel"}
                                buttonColor="bg-green-600 hover:bg-green-500 min-w-40 w-auto min-h-9"
                                onClick={handleDownload}
                                disabled={isSubmitDisabled || isDownloading}
                                loading={isDownloading}
                                icon={isDownloading ? <RefreshRoundedIcon /> : <DownloadIcon />}
                            />
                            
                            {loading && (
                                <MultiColorButton
                                    id="CancelSubmit"
                                    label="Cancel"
                                    buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                    onClick={handleCancelFetch}
                                    disabled={!loading}
                                    icon={<CancelIcon />}
                                />
                            )}
                        </div>
                    </div>
                </div>
                {errorMessage && (
                    <div className="select-none">
                        <Alert severity="error">{errorMessage}</Alert>
                    </div>
                )}
            </div>
        </LocalizationProvider>
    );
};

export default FilterRegionDistrictDateSubmit;