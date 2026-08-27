// muiButton.js
import React from 'react';
import Button from '@mui/material/Button';
 
const ResetButton = ({ label, onClick, type }) => {
  return (
<Button variant="contained" color="primary" type={type} style={{ backgroundColor: 'rgba(116, 116, 124, 0.8)', textTransform: 'none' }} onClick={onClick}>
      {label}
</Button>
  );
};
 
export default ResetButton;