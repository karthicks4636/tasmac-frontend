import React from "react";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import Button from "@mui/material/Button";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 800,
  bgcolor: "#ffffff", // Set background color
  borderRadius: "8px", // Add rounded corners
  border: "2px solid #007BFF", // Set border color
  boxShadow: "0px 0px 20px rgba(0, 0, 0, 0.2)", // Add box shadow
  pt: 2,
  px: 4,
  pb: 3,
};

// Define ChildModal function inside NestedModal component
function NestedModal() {
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => {
    setOpen(true);
  };
  const handleClose = () => {
    setOpen(false);
  };

  // State for Username and Password
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");

  // ChildModal function
  function ChildModal() {
    const [childOpen, setChildOpen] = React.useState(false);
    const handleChildOpen = () => {
      setChildOpen(true);
    };
    const handleChildClose = () => {
      setChildOpen(false);
    };

    return (
      <React.Fragment>
        <Button onClick={handleChildOpen}>Verify</Button>
        <Modal
          open={childOpen}
          onClose={handleChildClose}
          aria-labelledby="child-modal-title"
          aria-describedby="child-modal-description"
        >
          <Box sx={{ ...style, width: 800 }}>
            <h2 id="child-modal-title" style={{ color: "#007BFF" }}>
              Verification Details
            </h2>
            <div>
              <label htmlFor="username" style={{ color: "#007BFF" }}>
                Username:
              </label>
              <input
                type="text"
                id="username"
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  padding: "8px",
                  width: "100%",
                }}
              />
            </div>
            <div>
              <label htmlFor="password" style={{ color: "#007BFF" }}>
                Password:
              </label>
              <input
                type="password"
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  border: "1px solid #ced4da",
                  borderRadius: "4px",
                  padding: "8px",
                  width: "100%",
                }}
              />
            </div>
            <Button
              onClick={handleChildClose}
              style={{
                marginTop: "16px",
                background: "#007BFF",
                color: "#ffffff",
              }}
            >
              Close Verification Details
            </Button>
          </Box>
        </Modal>
      </React.Fragment>
    );
  }

  return (
    <div>
      <Button
        onClick={handleOpen}
        style={{ background: "#007BFF", color: "#ffffff" }}
      >
        Open modal
      </Button>
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="parent-modal-title"
        aria-describedby="parent-modal-description"
      >
        <Box sx={{ ...style, width: 800 }}>
          <h2 id="parent-modal-title" style={{ color: "#007BFF" }}>
            Verification
          </h2>
          <p id="parent-modal-description" style={{ color: "#333333" }}>
            Verify the below record with your credentials.
          </p>

          {/* Username and Password textboxes */}
          <div>
            <label htmlFor="username" style={{ color: "#007BFF" }}>
              Username:
            </label>
            <input
              type="text"
              id="username"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={{
                border: "1px solid #ced4da",
                borderRadius: "4px",
                padding: "8px",
                width: "100%",
              }}
            />
          </div>
          <div>
            <label htmlFor="password" style={{ color: "#007BFF" }}>
              Password:
            </label>
            <input
              type="password"
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                border: "1px solid #ced4da",
                borderRadius: "4px",
                padding: "8px",
                width: "100%",
              }}
            />
          </div>

          {/* Render the ChildModal component */}
          <ChildModal />
        </Box>
      </Modal>
    </div>
  );
}

export default NestedModal;
