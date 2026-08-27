import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import TextField from '@mui/material/TextField';
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import MultiColorButton from "@/component/multicolorButton";
import dayjs, { Dayjs } from 'dayjs';
import Alert from '@mui/material/Alert';
import { DateTimePicker } from "@mui/x-date-pickers";

const DateTimeTextFilter = ({ onFilterChange, loading }) => {
    // Ensure the initial state is a valid Date object
    const [startDate, setStartDate] = useState(() => {
        //const date = new Date(new Date().setMonth(new Date().getMonth()));
        const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [responseTime, setResponseTime] = useState(0);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);

    useEffect(() => {
        if (
            initialLoad &&
            startDate !== null &&
            responseTime !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [startDate, responseTime]);

    const handleStartDateChange = (date) => {
        setErrorMessage("");
        setIsSubmitDisabled(false);
        setStartDate(date);
    };

    const handleResponseTimeChange = (event) => {
        const value = event.target.value;
        if (/^[1-9]$/.test(value) || value === "") {
            setResponseTime(value);
        }
    };

    const handleSubmit = () => {
        const formatDate = (date) => {
            // Create a new Date object from the input string
            const newDate = new Date(date);

            // Extract year, month, and day components
            const year = newDate.getFullYear();
            const month = String(newDate.getMonth() + 1).padStart(2, '0');
            const day = String(newDate.getDate()).padStart(2, '0');
            const hour = String(newDate.getHours()).padStart(2, '0');
            const minute = String(newDate.getMinutes()).padStart(2, '0');
            const second = String(newDate.getSeconds()).padStart(2, '0');

            // Create the desired formatted string
            const formattedDate = `${year}-${month}-${day} ${hour}:${minute}:${second}`;

            return formattedDate;
        };

        onFilterChange({
            startDate: formatDate(startDate),
            responseTime,
        });
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-2" style={{ border: "none", flexWrap: "wrap" }}>

                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex flex-wrap items-center">
                            <div className="p-2 w-50 flex justify-end"
                                    style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                                >
                                    <h5 className="font-bold select-none">Date:</h5>
                                </div>
                            <div className="flex-1 min-w-50 mr-2">
                                <DateTimePicker
                                    views={['year', 'day', 'hours', 'minutes', 'seconds']}
                                    label="DD/MM/YYYY HH:MM:SS"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY HH:mm:ss"
                                />
                            </div>
                            {/* <div className="p-2 w-50 flex justify-end">
                                <h5 className="font-bold select-none">Response Time :</h5>
                            </div> */}
                            <div className="flex-1 min-w-40 mr-2 ">
                                <TextField
                                    id="response-time"
                                    type="text"
                                    label="Response Time"
                                    value={responseTime}
                                    onChange={handleResponseTimeChange}
                                    className="border rounded px-2 py-1"
                                    placeholder="Enter a number"
                                />
                            </div>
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

export default DateTimeTextFilter;
