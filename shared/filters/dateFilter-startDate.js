import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import MultiColorButton from "@/component/multicolorButton";
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const DateFilter = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [selectedDate, setSelectedDate] = useState(() => {
        const date = new Date();
        date.setHours(0, 0, 0, 0);
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

    useEffect(() => {
        if (initialLoad) {
            handleSubmit(); // Automatically triggers first submission on load
            setInitialLoad(false);
        }
    }, []);

    const checkIfDateIsInFuture = (date) => {
        const today = dayjs().startOf('day');
        const isFuture = dayjs(date).isAfter(today);

        if (isFuture) {
            setIsSubmitDisabled(true);
            setErrorMessage("Selected date cannot be in the future.");
            return true;
        }
        return false;
    };

    const handleDateChange = (date) => {
        const newDate = dayjs(date).toDate();
        
        setSelectedDate(newDate);
        const isFuture = checkIfDateIsInFuture(newDate);
        
        if (!isFuture) {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
        
        setSubmitButtonText("Submit");
    };

    const handleSubmit = () => {
        if (isSubmitDisabled) return;

        const formatDate = (date) => {
            return dayjs(date).format("YYYY-MM-DD");
        };

        // Trigger the onFilterChange function with necessary parameters
        onFilterChange({
            startDate: formatDate(selectedDate),
            isRefresh: submitButtonText === "Refresh" // Add this flag to indicate it's a refresh
        });

        // After submission, change button text to "Refresh"
        if (submitButtonText === "Submit") {
            setSubmitButtonText("Refresh");
        }
    };

    // Handle refresh action
    const handleRefresh = () => {
        handleSubmit(); // This will pass isRefresh: true to the parent
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="py-4 flex justify-between items-center box-body flex-wrap gap-2">
                    <div className="flex flex-wrap justify-between items-center gap-y-2">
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
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY"
                                    maxDate={dayjs()} // Disable future dates
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label={submitButtonText}
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={submitButtonText === "Refresh" ? handleRefresh : handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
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

export default DateFilter;
