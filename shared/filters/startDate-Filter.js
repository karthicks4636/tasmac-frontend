import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import MultiColorButton from "@/component/multicolorButton";
import dayjs from 'dayjs';
import MonthDropdown from '@/shared/layout-components/dropdown/monthDropdown';
import CachedIcon from '@mui/icons-material/Cached';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';

const DateFilter = ({ onFilterChange, loading, handleCancelFetch }) => {
    // Only use startDate now
    const [startDate, setStartDate] = useState(() => {
       // const date = new Date(new Date().setMonth(new Date().getMonth() - 1));
       const date = new Date();
        return isNaN(date.getTime()) ? new Date() : date;
    });

    const [initialLoad, setInitialLoad] = useState(true);
    const [isMonth, setIsMonth] = useState(false);
    const monthDates = {
        1: '2024-01-01',
        2: '2024-02-01',
        3: '2024-03-01',
        4: '2024-04-01',
        5: '2024-05-01',
        6: '2024-06-01',
        7: '2024-07-01',
        8: '2024-08-01',
        9: '2024-09-01',
        10: '2024-10-01',
        11: '2024-11-01',
        12: '2024-12-01'
    };
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);

    useEffect(() => {
        if (initialLoad && startDate !== null) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [startDate]);

    const handleStartDateChange = (date) => {
        setStartDate(date);
        setErrorMessage("");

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
            return dayjs(date).format("YYYY-MM-DD"); // Format as YYYY-MM-DD
        };

        onFilterChange({
            startDate: formatDate(startDate),
        });
    };

    const handleMonthChange = async (values) => {
        if (values.monthId !== selectedMonth) {
            setSelectedMonth(values.monthId);
            setStartDate(monthDates[values.monthId]);

            onFilterChange({
                startDate: monthDates[values.monthId],
            });
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-2" style={{ border: "none", flexWrap: "wrap" }}>
                    {!isMonth ? (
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
                                        shouldDisableDate={(date) => dayjs(date).isAfter(dayjs())} // Disable future dates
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
                                {loading &&
                                    <MultiColorButton
                                        id="CancelSubmit"
                                        label="Cancel"
                                        buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                        onClick={handleCancelFetch}
                                        disabled={!loading}
                                        // loading={!isLoading}
                                        icon={<CancelIcon />}
                                    />
                                }
                            </div>
                        </div>
                    ) : (
                        <div className="flex">
                            <div className="p-2 flex justify-end">
                                <h5 className="font-bold">Select Month:</h5>
                            </div>
                            <MonthDropdown
                                onStateChange={handleMonthChange}
                                isRequired={false}
                            />
                        </div>
                    )}
                    {/* <div className="p-2 border-t-2 md:border-t-0 md:border-l-2">
                        <MultiColorButton
                            id="toggle-button"
                            label="Change Filter"
                            buttonColor="bg-orange-400 hover:bg-orange-300 min-w-32 w-auto min-h-9"
                            onClick={() => setIsMonth(prevState => !prevState)}
                            icon={<CachedIcon />}
                        />
                    </div> */}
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
