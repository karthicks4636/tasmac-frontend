import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import MultiColorButton from "@/component/multicolorButton";
import dayjs, { Dayjs } from 'dayjs';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const DateFilter = ({ onFilterChange, loading, handleCancelFetch, handleRefresh }) => {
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
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

    useEffect(() => {
        if (
            initialLoad &&
            startDate !== null &&
            endDate !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
            setSubmitButtonText("Refresh");
        }
    }, [startDate, endDate]);

    const checkIfDatesAreInFuture = (start, end) => {
        const today = new Date();
        const isFuture = (date) => new Date(date) > today;

        if (isFuture(start) || isFuture(end)) {
            setIsSubmitDisabled(true);
            setErrorMessage("Selected date cannot be in the future.");
        } else {
            setIsSubmitDisabled(false);
        }
    };

    const handleStartDateChange = (date) => {
        if (new Date(date) > new Date(endDate)) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
        }
        setStartDate(date);
        checkIfDatesAreInFuture(date, endDate);
        setSubmitButtonText("Submit");
    };

    const handleEndDateChange = (date) => {
        if (new Date(startDate) > new Date(date)) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
        }
        setEndDate(date);
        checkIfDatesAreInFuture(startDate, date);
        setSubmitButtonText("Submit");
    };

    const handleSubmit = () => {
        const formatDate = (date) => {
            return date.toISOString().split("T")[0];
        };

        onFilterChange({
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });
        setSubmitButtonText("Refresh");
    };

    const handleRefreshClick = () => {
        if (submitButtonText === "Refresh") {
            handleRefresh(); // Call the refresh function from parent
        } else {
            handleSubmit(); // Regular submit
        }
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
                        <div className="flex flex-wrap">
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
                                    clearable
                                    shouldDisableDate={(date) => {
                                        const today = dayjs();
                                        const start = dayjs(startDate);
                                        return dayjs(date).isBefore(start, 'day') || dayjs(date).isAfter(today);
                                    }}
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label={submitButtonText}
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleRefreshClick}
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
        </LocalizationProvider >
    );
};

export default DateFilter;