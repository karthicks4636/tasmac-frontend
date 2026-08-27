import React from "react";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Tooltip from "@mui/material/Tooltip";
import { styled } from "@mui/material/styles";

const CustomTooltip = styled(({ className, ...props }) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(() => ({
  [`& .MuiTooltip-tooltip`]: {
    // backgroundColor: "#fff",
    // color: "#333",
    backgroundColor: "#333",
    color: "#fff",
    fontSize: "16px",
    borderRadius: "8px",
    padding: "10px",
    boxShadow: "0px 4px 10px rgba(0, 0, 0, 0.3)",
  },
  [`& .MuiTooltip-arrow`]: {
    color: "#333",
  },
}));

const MultiColorButton = ({
  label,
  onClick,
  type,
  buttonColor,
  disabled,
  icon,
  loading,
  tooltip,
}) => {
  return (
    <CustomTooltip title={tooltip} arrow>
      <span> {/* Tooltip requires a single child element, and <Button> may not render if disabled */}
        <Button
          variant="contained"
          color="primary"
          className={buttonColor}
          type={type}
          style={{ textTransform: "none" }}
          onClick={onClick}
          startIcon={!loading && icon}
          disabled={disabled || loading}
        >
          {loading ? (
            <span className="select-none gap-2 flex items-center">
              <CircularProgress size={24} color="inherit" />
              Loading
            </span>
          ) : (
            label
          )}
        </Button>
      </span>
    </CustomTooltip>
  );
};

export default MultiColorButton;
