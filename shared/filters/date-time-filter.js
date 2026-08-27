import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import TextField from '@mui/material/TextField';
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import MultiColorButton from "@/component/multicolorButton";
import dayjs, { Dayjs } from 'dayjs';
import Alert from '@mui/material/Alert';
import { DateTimePicker } from "@mui/x-date-pickers";

const DateTimeFilter = ({ onFilterChange, loading }) => {
    // Ensure the initial state is a valid Date object
    const [startDate, setStartDate] = useState(() => {
        const date = new Date(new Date().setMonth(new Date().getMonth()));
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [responseTime, setResponseTime] = useState(0);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);

    useEffect(() => {
        if (
            initialLoad &&
            startDate !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [startDate]);

    const handleStartDateChange = (date) => {
        setErrorMessage("");
        setStartDate(date);

        // Check if the selected date is in the future
        if (date && dayjs(date).isAfter(dayjs())) {
            setIsSubmitDisabled(true);
            setErrorMessage("Selected date cannot be in the future.");
        } else {
            setIsSubmitDisabled(false);
        }
    };

    const handleSubmit = () => {
        const formatDate = (date) => {
            const newDate = new Date(date);
            const year = newDate.getFullYear();
            const month = String(newDate.getMonth() + 1).padStart(2, '0');
            const day = String(newDate.getDate()).padStart(2, '0');
            const hour = String(newDate.getHours()).padStart(2, '0');
            const minute = String(newDate.getMinutes()).padStart(2, '0');
            const second = String(newDate.getSeconds()).padStart(2, '0');

            return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
        };

        onFilterChange({
            startDate: formatDate(startDate),
            responseTime,
        });
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-4" style={{ border: "none", flexWrap: "wrap" }}>

                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex  flex-wrap item-center">
                            <div className="p-2 w-50 flex justify-end"
                                    style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                                >
                                    <h5 className="font-bold select-none">From Date:</h5>
                                </div>
                            <div className="flex-1 min-w-50 mr-2 ">
                                <DateTimePicker
                                    views={['year', 'day', 'hours', 'minutes', 'seconds']}
                                    label="DD/MM/YYYY HH:MM:SS"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY HH:mm:ss"
                                    shouldDisableDate={(date) => dayjs(date).isAfter(dayjs())} // Disable future dates
                                />
                            </div>
                            {/* <div className="p-2 w-50 flex justify-end">
                                <h5 className="font-bold select-none">Response Time :</h5>
                            </div> */}
                            {/*  <div className="flex-1 min-w-50 mr-2 ">
                                <TextField
                                    id="response-time"
                                    label=" Response Time"
                                    type="text"
                                    value={responseTime}
                                    onChange={handleResponseTimeChange}
                                    className="border rounded px-2 py-1"
                                    placeholder="Enter a number"
                                    InputLabelProps={{
                                        style: {
                                            justifyContent: 'center',
                                        },
                                    }}
                                />
                            </div> */}
                        </div>

                        <div>
                            <MultiColorButton
                                id="buttonSubmit"
                                label="Submit"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                            />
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

export default DateTimeFilter;