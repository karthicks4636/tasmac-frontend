import React from 'react';
import { TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs'; // Import dayjs

const DateInput = ({ label, value, onChange, disabled }) => {
    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <DatePicker
                label={label}
                value={value ? dayjs(value) : null}
                onChange={onChange}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        fullWidth
                    />
                )}
                disabled={disabled}
            />
        </LocalizationProvider>
    );
};

export default DateInput;
