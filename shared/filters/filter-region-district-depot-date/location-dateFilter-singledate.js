import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import MultiColorButton from "@/component/multicolorButton";
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import FilterRegionDistrictShopIndex from "./filter-region-district-shop-date-index";
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const LocationSingleDateFilter = ({ onFilterChange, loading, handleCancelFetch }) => {
    // Ensure the initial state is a valid Date object
    const [startDate, setStartDate] = useState(() => {
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

    useEffect(() => {
        if (
            initialLoad &&
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined &&
            startDate !== null && startDate !== undefined
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDistrict, selectedRegion, selectedShopNo, startDate]);

    const handleStartDateChange = (date) => {
        setErrorMessage("");
        setIsSubmitDisabled(false);
        setStartDate(date);
        setSubmitButtonText("Submit");
    };

    const handleSubmit = () => {
        setSubmitButtonText("Refresh");
        const formatDate = (date) => {
            if (date.toString().includes('T')) {
                return new Date(date).toISOString().split("T")[0];
            }
            return date;
        };

        onFilterChange({
            startDate: formatDate(startDate),
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedShopNo: selectedShopNo,
        });
    };

    const handleLocationChange = (values) => {
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedRegion !== values.selectedRegion ||
            selectedShopNo !== values.selectedShopNo
        ) {
            setSubmitButtonText("Submit");
            setSelectedRegion(values.selectedRegion);
            setSelectedDistrict(values.selectedDistrict);
            setSelectedShopNo(values.selectedShopNo);
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="box-body py-4 flex justify-between items-center flex-wrap border-none gap-2">
                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex flex-wrap">
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">Select Date:</h5>
                            </div>
                            <div className="flex-1 min-w-40 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY"
                                    maxDate={dayjs()} 
                                />
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label={submitButtonText}
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
                            />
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

            {/* Component for Region, District, Shop dropdowns */}
            <FilterRegionDistrictShopIndex
                onFilterChange={handleLocationChange}
            />
        </LocalizationProvider>
    );
};

export default LocationSingleDateFilter;