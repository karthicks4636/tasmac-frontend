import React, { useState, useEffect } from "react";
import { Button, TextField, Box, Typography, IconButton, Snackbar, Alert } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";

const EditForm = ({ apiId, onClose }) => {
  const [parentData, setParentData] = useState({
    p_appName: "",
    p_endPoint: "",
    p_method: "",
    p_isDbconnect: 1,
    p_query: "",
    p_isTokenRequired: 1,
    p_isDynamic: 1,
    p_directResponse: null,
    p_rateLimitPerMinutes: 60,
    p_isActive: 1,
    p_isSupplierApi: 0,
  });

  const [childParams, setChildParams] = useState([
    { name: "", type: "", isRequired: 1, isActive: 1, orderByManual: 1 },
  ]);

  const [snackbarOpen, setSnackbarOpen] = useState(false); // State for Snackbar
  const [loading, setLoading] = useState(true); // State for loading
  const [error, setError] = useState(null); // State for error handling

  // Fetch data by ID when the component mounts
  useEffect(() => {
    const fetchData = async () => {
      try {
        const api_url = process.env.API_URL
        const response = await fetch(
          `${api_url}/api/tnt-api-config-select-by-id-query`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ p_apiId: apiId }),
          }
        );

        if (!response.ok) {
          // Log the response body for more details
          const errorResponse = await response.json();
          console.error("API Error Response:", errorResponse);
          throw new Error(`API Error: ${response.status} - ${response.statusText}`);
        }

        const result = await response.json();
        console.log("Fetched Data:", result);

        // Validate the API response
        if (!result.data || !Array.isArray(result.data)) {
          throw new Error("Invalid API response: Missing or invalid data array");
        }

        // Extract parent data from the first array
        const parentDataArray = result.data[0];
        if (!parentDataArray || !Array.isArray(parentDataArray) || parentDataArray.length === 0) {
          throw new Error("Invalid API response: Missing or invalid parent data");
        }

        const parentDataResponse = parentDataArray[0]; // First item in the parent data array
        const mappedParentData = {
          p_appName: parentDataResponse.appName || "",
          p_endPoint: parentDataResponse.endPoint || "",
          p_method: parentDataResponse.method || "",
          p_isDbconnect: parentDataResponse.isDbconnect || 1,
          p_query: parentDataResponse.query || "",
          p_isTokenRequired: parentDataResponse.isTokenRequired || 1,
          p_isDynamic: parentDataResponse.isDynamic || 1,
          p_directResponse: parentDataResponse.directResponse || null,
          p_rateLimitPerMinutes: parentDataResponse.rateLimitPerMinutes || 60,
          p_isActive: parentDataResponse.isActive || 1,
          p_isSupplierApi: parentDataResponse.isSupplierApi || 0,
        };

        // Set parent data
        setParentData(mappedParentData);

        // Extract child parameters from the second array
        const childParamsArray = result.data[1];
        if (childParamsArray && Array.isArray(childParamsArray)) {
          const mappedChildParams = childParamsArray.map((param) => ({
            name: param.name || "",
            type: param.type || "",
            isRequired: param.isRequired || 1,
            isActive: param.isActive || 1,
            orderByManual: param.orderByManual || 1,
          }));
          setChildParams(mappedChildParams);
        }

        setLoading(false); // Stop loading
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Failed to fetch data. Please check the console for details.");
        setLoading(false); // Stop loading
      }
    };

    fetchData();
  }, [apiId]);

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
    e.preventDefault(); // Prevent default form submission behavior
    console.log("Form submitted"); // Debugging: Check if the function is called

    // Prepare the request body
    const requestBody = {
      p_apiId: apiId, // Include the API ID for update
      ...parentData,
      p_params: JSON.stringify(childParams), // Convert array to JSON string
    };

    console.log("Request Body:", requestBody); // Debugging: Log the request body

    try {
      const api_url = process.env.API_URL
      const response = await fetch(
        `${api_url}/api/tnt-api-config-update-query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(requestBody),
        }
      );

      console.log("API Response:", response); // Debugging: Log the API response

      if (!response.ok) {
        // Log the response body for more details
        const errorResponse = await response.json();
        console.error("API Error Response:", errorResponse);
        throw new Error(`API Error: ${response.status} - ${response.statusText}`);
      }

      const result = await response.json();
      console.log("API Result:", result); // Debugging: Log the API result

      // Show success message
      setSnackbarOpen(true);

      // Close the modal after successful submission
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("Failed to submit form. Please check the console for details.");
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false); // Close the Snackbar
  };

  if (loading) {
    return <Typography>Loading...</Typography>; // Show loading state
  }

  if (error) {
    return <Typography color="error">{error}</Typography>; // Show error message
  }

  return (
    <Box sx={{ maxWidth: 600, margin: "auto", padding: 2 }}>
      <Typography variant="h5" gutterBottom>
        Edit API Config and Params
      </Typography>
      <form onSubmit={handleSubmit}>
        {/* Parent Data Fields */}
        {Object.keys(parentData).map((key) => (
          <TextField
            key={key}
            label={key.replace("_", " ").toUpperCase()} // Format label for better readability
            name={key}
            value={parentData[key] || ""}
            onChange={handleParentChange}
            fullWidth
            margin="normal"
            variant="outlined"
            required // Ensure the field is required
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
              required // Ensure the field is required
            />
            <TextField
              label="Type"
              name="type"
              value={param.type}
              onChange={(e) => handleChildChange(index, e)}
              size="small"
              variant="outlined"
              fullWidth
              required // Ensure the field is required
            />
            <IconButton onClick={() => removeChild(index)} color="error">
              <RemoveIcon />
            </IconButton>
          </Box>
        ))}
        <Button startIcon={<AddIcon />} onClick={addChild} variant="outlined" sx={{ marginBottom: 2 }}>
          Add Parameter
        </Button>

        {/* Submit and Close Buttons */}
        <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 2 }}>
          <Button onClick={onClose} variant="outlined" color="secondary" type="button">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            Update
          </Button>
        </Box>
      </form>

      {/* Snackbar for success message */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000} // Auto-close after 6 seconds
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }} // Position of the Snackbar
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: "100%" }}>
          Form updated successfully!
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default EditForm;