import TextField from "@mui/material/TextField";
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import ResetButton from "@/shared/layout-components/buttons/resetButton";
import Box from "@mui/material/Box";
import Modal from "@mui/material/Modal";
import React, { useState, useEffect } from "react";
import Link from "next/link";

const style = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  border: "2px solid #000",
  boxShadow: 24,
  p: 4,
};

const Popup = ({ open, onClose }) => {
  const [modalState, setModalState] = React.useState(false);

  useEffect(() => {
    if (open) {
      setModalState(true);
    }
  }, [open]);

  const handleModal = () => {
    setModalState(false);
    onClose();
  };
  return (
    <Modal
      open={modalState}
      onClose={handleModal}
      aria-labelledby="modal-modal-title"
      aria-describedby="modal-modal-description"
    >
      <Box sx={style}>
        <form>
          <div className="grid items-center gap-y-2">
            <div className="h-14 md:h-16 lg:h-20">
              <TextField
                type="Username"
                id="Username"
                name="Username"
                label="Enter Username"
                variant="outlined"
                fullWidth
                required
                margin="normal"
                size="small"
                InputProps={{
                  className:
                    "dark:bg-bgdark dark:border-white/10 dark:text-white/70",
                }}
                InputLabelProps={{
                  size: "small",
                }}
              />
            </div>
            <div className="h-14 md:h-16 lg:h-20">
              <TextField
                type="password"
                id="password"
                name="password"
                label="Enter Password"
                variant="outlined"
                fullWidth
                required
                margin="normal"
                size="small"
                InputProps={{
                  className:
                    "dark:bg-bgdark dark:border-white/10 dark:text-white/70",
                }}
                InputLabelProps={{
                  size: "small",
                }}
              />
              <Link
                href={
                  "/components/authentication/forgot-password/forgotPassword/"
                }
              >
                <p className="text-blue-500 hover:underline">Forgot Password</p>
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-x-2 mt-4">
              <MuiButton
                id="buttonSubmit"
                href={"/components/dashboards/sales/"}
                label="Login"
              />
              <ResetButton id="reset" label="Reset" type="reset" />
            </div>
          </div>
        </form>
      </Box>
    </Modal>
  );
};
export default Popup;
