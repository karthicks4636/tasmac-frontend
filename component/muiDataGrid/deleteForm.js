import React, { useState } from "react";
import { Button, Box, Typography, Snackbar, Alert, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from "@mui/material";

const DeleteForm = ({ apiId, onClose, onDeleteSuccess }) => {
  const [snackbarOpen, setSnackbarOpen] = useState(false); // State for Snackbar
  const [error, setError] = useState(null); // State for error handling
  const [openDialog, setOpenDialog] = useState(true); // State for confirmation dialog

  const handleDelete = async () => {
    try {
      const api_url = process.env.API_URL 
      const response = await fetch(
        `${api_url}/api/tnt-api-config-delete-query`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ p_apiId: apiId }), // Pass the API ID to delete
        }
      );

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

      // Notify parent component of successful deletion
      if (onDeleteSuccess) {
        onDeleteSuccess();
      }

      // Close the modal after successful deletion
      if (onClose) {
        onClose();
      }
    } catch (error) {
      console.error("Error deleting API:", error);
      setError("Failed to delete API. Please check the console for details.");
    }
  };

  const handleSnackbarClose = () => {
    setSnackbarOpen(false); // Close the Snackbar
  };

  const handleCloseDialog = () => {
    setOpenDialog(false); // Close the confirmation dialog
    if (onClose) {
      onClose(); // Close the modal
    }
  };

  return (
    <Box sx={{ maxWidth: 600, margin: "auto", padding: 2 }}>
      {/* Confirmation Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
      >
        <DialogTitle id="alert-dialog-title">Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText id="alert-dialog-description">
            Are you sure you want to delete the API with ID: <strong>{apiId}</strong>? This action cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleDelete} color="error" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for success message */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={6000} // Auto-close after 6 seconds
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "top", horizontal: "center" }} // Position of the Snackbar
      >
        <Alert onClose={handleSnackbarClose} severity="success" sx={{ width: "100%" }}>
          API deleted successfully!
        </Alert>
      </Snackbar>

      {/* Error Message */}
      {error && (
        <Typography color="error" sx={{ marginTop: 2 }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default DeleteForm;
