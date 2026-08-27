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
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterRegionDepotDateSubmit = ({ onFilterChange, loading, handleCancelFetch, handleRefresh }) => {
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [endDate, setEndDate] = useState(() => {
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });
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
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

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
        // Enable submit when dates and region are selected (depot is optional)
        const requiredFiltersSelected = startDate && endDate && selectedRegion !== null;
        setIsSubmitDisabled(!requiredFiltersSelected);
        
        if (initialLoad && requiredFiltersSelected) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [startDate, endDate, selectedRegion, selectedDepot]);

    // Fetch regions for the dropdown
    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await fetchDynamicData(9);
                if (data.data) {
                    // Check if "All Region" already exists in the data
                    const hasAllRegion = data.data.some(region => region.regionId === 0);
                    
                    // Add "All Region" option only if it doesn't exist
                    const regions = hasAllRegion 
                        ? data.data 
                        : [{ regionId: 0, regionName: "All Region" }, ...data.data];
                    
                    setRegionDropdownData(regions);
                    
                    // If we have srmId from localStorage and it's not 0, try to auto-select it
                    if (srmId && srmId > 0 && regions.some(region => region.regionId === srmId)) {
                        setSelectedRegion(srmId);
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
            if (selectedRegion !== null && selectedRegion !== 0) {
                try {
                    const params = { p_srmId: selectedRegion };
                    const data = await fetchDynamicData(154, params);
                    if (data.data) {
                        setDepots(data.data);
                        
                        // If we have depotId from localStorage and it matches one of the depots, auto-select it
                        if (depotId && depotId > 0 && data.data.some(depot => depot.depotId === depotId)) {
                            setSelectedDepot(depotId);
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

    const checkIfDatesAreInFuture = (start, end) => {
        const today = new Date();
        const isFuture = (date) => new Date(date) > today;

        if (isFuture(start) || isFuture(end)) {
            setIsSubmitDisabled(true);
            setErrorMessage("Selected date cannot be in the future.");
        } else {
            // Only require dates and region
            const requiredFiltersSelected = startDate && endDate && selectedRegion !== null;
            setIsSubmitDisabled(!requiredFiltersSelected);
        }
    };

    const handleStartDateChange = (date) => {
        if (new Date(date) > new Date(endDate)) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
            // Only require dates and region
            const requiredFiltersSelected = date && endDate && selectedRegion !== null;
            setIsSubmitDisabled(!requiredFiltersSelected);
        }
        setStartDate(date);
        setSubmitButtonText("Submit");
        checkIfDatesAreInFuture(date, endDate);
    };

    const handleEndDateChange = (date) => {
        if (new Date(startDate) > new Date(date)) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
            // Only require dates and region
            const requiredFiltersSelected = startDate && date && selectedRegion !== null;
            setIsSubmitDisabled(!requiredFiltersSelected);
        }
        setEndDate(date);
        setSubmitButtonText("Submit");
        checkIfDatesAreInFuture(startDate, date);
    };

    const handleSubmit = () => {
        const formatDate = (date) => {
            return date.toISOString().split("T")[0];
        };
        setSubmitButtonText("Refresh");
        
        // If "All Region" is selected, force depot to be 0
        const finalDepot = selectedRegion === 0 ? 0 : selectedDepot;
        
        onFilterChange({
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
            selectedRegion: selectedRegion,
            selectedDepot: finalDepot,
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
        
        // Only require dates and region
        const requiredFiltersSelected = startDate && endDate && value.value !== null;
        setIsSubmitDisabled(!requiredFiltersSelected);

        // If "All Region" (0) is selected, set depot to 0 and submit automatically
        if (value.value === 0) {
            setSelectedDepot(0);
            // Trigger submission after a small delay to allow state updates
            setTimeout(() => {
                handleSubmit();
            }, 100);
        }
    };

    const handleDepotSelection = (value) => {
        setSelectedDepot(value.value);
        setSubmitButtonText("Submit");
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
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

                        <div className="flex items-center flex-wrap">
                            {/* From Date */}
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">From Date:</h5>
                            </div>
                            <div className="flex-1 min-w-40 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    format="DD/MM/YYYY"
                                    shouldDisableDate={(date) =>
                                        endDate && dayjs(date).isAfter(dayjs(endDate))
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex items-center flex-wrap">
                            {/* To Date */}
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">To Date:</h5>
                            </div>
                            <div className="flex-1 min-w-40 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={endDate ? dayjs(endDate) : null}
                                    onChange={handleEndDateChange}
                                    format="DD/MM/YYYY"
                                    shouldDisableDate={(date) => {
                                        const today = dayjs();
                                        const start = dayjs(startDate);
                                        return dayjs(date).isBefore(start, 'day') || dayjs(date).isAfter(today);
                                    }}
                                />
                            </div>
                        </div>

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

                        {/* Depot Dropdown - Now optional */}
                        {selectedRegion !== null && selectedRegion !== 0 && depots.length > 0 && (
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
        </LocalizationProvider>
    );
};

export default FilterRegionDepotDateSubmit;
