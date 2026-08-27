import React, { useState } from "react";
import { Button, TextField, Box, Typography, IconButton, Snackbar, Alert } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

const CreateForm = ({ onClose }) => {
  const [parentData, setParentData] = useState({
    p_appName: "",
    p_endPoint: "",
    p_method: "",
    p_isDbconnect: 1,
    p_query: "",
    p_isTokenRequired: 0,
    p_isDynamic: 1,
    p_directResponse: null,
    p_rateLimitPerMinutes: 1000,
    p_isActive: 1,
    p_isSupplierApi: 0,
  });

  const [childParams, setChildParams] = useState([
    { name: "", type: "", isRequired: 1, isActive: 1, orderByManual: 1 },
  ]);

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [error, setError] = useState(null);

  const handleParentChange = (e) => {
    setParentData({ ...parentData, [e.target.name]: e.target.value });
  };

  const handleChildChange = (index, e) => {
    const newChildParams = [...childParams];
    newChildParams[index][e.target.name] = e.target.value;
    setChildParams(newChildParams);
  };

  const addChild = () => {
    setChildParams([
      ...childParams,
      { name: "", type: "", isRequired: 1, isActive: 1, orderByManual: childParams.length + 1 },
    ]);
  };

  const removeChild = (index) => {
    const newChildParams = childParams.filter((_, i) => i !== index);
    setChildParams(newChildParams);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Form submitted");

    const requestBody = {
      ...parentData,
      p_params: JSON.stringify(childParams),
    };

    console.log("Request Body:", requestBody);

    try {
      const api_url = process.env.API_URL;
      const response = await fetch(
        `${api_url}/api/tnt-api-config-insert-query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      console.log("API Response:", response);

      if (!response.ok) {
        const errorResponse = await response.json();
        console.error("API Error Response:", errorResponse);
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
      }

      const result = await response.json();
      console.log("API Result:", result);

      setSnackbarOpen(true);

      if (onClose) {
        onClose(); // Close the modal after successful submission
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("Failed to submit form. Please check the console for details.");
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false);
  };

  return (
    <Box sx={{ maxWidth: 600, margin: "auto", padding: 2 }}>
      <Typography variant="h5" gutterBottom>
        API Config and Params Entry
      </Typography>
      <form onSubmit={handleSubmit}>
        {/* Parent Data Fields */}
        {Object.keys(parentData).map((key) => (
          <TextField
            key={key}
            label={key.replace("_", " ").toUpperCase()}
            name={key}
            value={parentData[key] || ""}
            onChange={handleParentChange}
            fullWidth
            margin="normal"
            variant="outlined"
            required
          />
        ))}

        {/* Child Data Fields */}
        <Typography variant="h6" sx={{ marginTop: 2, marginBottom: 2 }}>
          Parameters
        </Typography>
        {childParams.map((param, index) => (
          <Box key={index} sx={{ display: "flex", gap: 1, alignItems: "center", marginBottom: 2 }}>
            <TextField
              label="Name"
              name="name"
              value={param.name}
              onChange={(e) => handleChildChange(index, e)}
              size="small"
              variant="outlined"
              fullWidth
              required
            />
            <TextField
              label="Type"
              name="type"
              value={param.type}
              onChange={(e) => handleChildChange(index, e)}
              size="small"
              variant="outlined"
              fullWidth
              required
            />
            <IconButton onClick={() => removeChild(index)} color="error">
              <RemoveIcon />
            </IconButton>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={addChild} variant="outlined" sx={{ marginBottom: 2 }}>
          Add Parameters
        </Button>

        {/* Submit and Close Buttons */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
          <Button onClick={onClose} variant="outlined" color="secondary" type="button">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Submit
          </Button>
        </Box>
      </form>

      {/* Snackbar for success message */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: "100%" }}>
          Form submitted successfully!
        </Alert>
      </Snackbar>

      {/* Error message */}
      {error && (
        <Typography color="error" sx={{ marginTop: 2 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default CreateForm;
