import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import axios from "axios";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import RegionDropdown from "../layout-components/dropdown/regionDropdown";
import MonthDropdown from "../layout-components/dropdown/monthDropdown";
import DistrictDropdown from "../layout-components/dropdown/districtDropdown";
import TalukaDropdown from "../layout-components/dropdown/talukaDropdown";

const SalesDashboardFilterDate = ({ onFilterChange }) => {
    const [startDate, setStartDate] = useState(() => {
        const date = new Date(new Date().setMonth(new Date().getMonth() - 1));
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [endDate, setEndDate] = useState(() => {
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [selectedTaluka, setSelectedTaluka] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);

    useEffect(() => {
        if (
            initialLoad &&
            selectedRegion !== null &&
            startDate !== null &&
            endDate !== null &&
            selectedDistrict !== null &&
            selectedTaluka !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedRegion, startDate, endDate, selectedDistrict, selectedTaluka]);

    const handleStartDateChange = (date) => {
        const newDate = date ? date.toDate() : null;
        if (newDate && endDate && newDate > endDate) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
        setStartDate(newDate);
    };

    const handleEndDateChange = (date) => {
        const newDate = date ? date.toDate() : null;
        if (newDate && startDate && startDate > newDate) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
        setEndDate(newDate);
    };

    const formatDate = (date) => {
        if (!date) return null;
        return new Date(date).toISOString().split("T")[0];
    };

    const handleTalukaChange = (value) => {
        setSelectedTaluka(value);
    };

    const handleDistrictChange = (value) => {
        setSelectedDistrict(value);
        setSelectedTaluka(null);
    };

    const handleRegionChange = (value) => {
        setSelectedRegion(value);
        setSelectedDistrict(null);
        setSelectedTaluka(null);
    };

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion,
            selectedDistrict,
            selectedTaluka,
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header" style={{ border: "none", flexWrap: "wrap" }}>
                    <div className="flex-1 mr-2" style={{ position: "relative" }}>
                        <RegionDropdown onStateChange={handleRegionChange} isRequired={false} />
                    </div>
                    <div className="flex-1 mr-2" style={{ position: "relative" }}>
                        <DistrictDropdown
                            onStateChange={handleDistrictChange}
                            isRequired={false}
                            clearSelectionTrigger={!selectedDistrict}
                            p_regionId={selectedRegion?.regionId}
                        />
                    </div>
                    <div className="flex-1 mr-2" style={{ position: "relative" }}>
                        <TalukaDropdown
                            onStateChange={handleTalukaChange}
                            isRequired={false}
                            clearSelectionTrigger={!selectedTaluka}
                            p_districtId={selectedDistrict?.districtId}
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center flex-wrap">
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
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY"
                                    shouldDisableDate={(date) =>
                                        endDate && dayjs(date).isAfter(dayjs(endDate))
                                    }
                                />
                            </div>
                        </div>
                        <div className="flex items-center flex-wrap">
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
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY"
                                    shouldDisableDate={(date) =>
                                        startDate && dayjs(date).isBefore(dayjs(startDate))
                                    }
                                />
                            </div>
                        </div>
                    </div>
                    <MuiButton id="buttonSubmit" label="Submit" onClick={handleSubmit} disabled={isSubmitDisabled} />
                </div>
                {errorMessage && (
                    <div className="select-none mt-2">
                        <Alert severity="error">{errorMessage}</Alert>
                    </div>
                )}
            </div>
        </LocalizationProvider>
    );
};

export default SalesDashboardFilterDate;
