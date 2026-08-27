import React from 'react';
import TextField from '@mui/material/TextField';

const StringInput = ({ label, value, onChange, disabled }) => {
    return (
        <TextField
            label={label}
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            fullWidth
            InputLabelProps={{
                size: 'small',
            }}
            disabled={disabled}
        />
    );
};

export default StringInput;
