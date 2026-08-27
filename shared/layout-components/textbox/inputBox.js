import * as React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';

export default function ValidationTextField({label, onChange, helperText}) {
  return (
    <Box
      component="form"
      sx={{
        '& .MuiTextField-root': { m: 1, width: '25ch' },
      }}
      autoComplete="off"
    >
      <div>
        <TextField
          error
          id="outlined-error-helper-text"
          label={label}
          onChange={onChange}
          helperText={helperText}
        />
      </div>
    </Box>
  );
}