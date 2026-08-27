// muiButton.js
import React from 'react';
import Button from '@mui/material/Button';
 
const MuiButton = ({ label, onClick, type }) => {
  return (
<Button variant="contained" color="primary" type={type} style={{ backgroundColor: 'rgba(0, 0, 255, 0.8)', textTransform: 'none' }} onClick={onClick}>
      {label}
</Button>
  );
};
 
export default MuiButton;