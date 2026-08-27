import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';

const CheckboxInput = ({ label, value, onChange, disabled }) => {
    return (
        <FormControlLabel
            control={
                <Checkbox
                    checked={value === 1} // Check if value is 1, set checked to true
                    onChange={(e) => onChange(e.target.checked ? 1 : 0)}
                    disabled={disabled}
                />
            }
            label={label}
        />
    );
};

export default CheckboxInput;
