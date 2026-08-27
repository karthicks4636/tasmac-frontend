import React from 'react';
import TextField from '@mui/material/TextField';

const NumberInput = ({ label, value, onChange, disabled }) => {
    return (
        <TextField
            label={label}
            value={value || ""}
            onChange={(e) => onChange(Number(e.target.value))}
            type="number"
            fullWidth
            InputLabelProps={{
                size: 'small',
            }}
            disabled={disabled}
        />
    );
};

export default NumberInput;
