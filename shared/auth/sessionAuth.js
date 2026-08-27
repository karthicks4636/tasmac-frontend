// sessionAuth.js

import axios from "axios";

async function verifyTokenOnServer(token) {
  try {
    const response = await axios.post(
      `${process.env.API_URL}/verifyToken`,

      null,
      {
        headers: { Authorization: `Bearer ${token}` },

        timeout: 0,
      }
    );

    if (response && response.data && response.data.Message) {
      if (response.data.Message === "Login Successfull") {
        // Token is valid, do nothing or perform additional actions

        return;
      } else {
        throw new Error(response.data.Message);
      }
    } else {
      throw new Error("Unexpected response format");
    }
  } catch (error) {
    throw new Error("Failed to verify token on the server");
  }
}

async function checkTokenAndHandleSession() {
  // if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');

    if (!token) {
      handleSessionExpired();
      return;
    }
  // } else {
  //   console.error('Window is not defined. Unable to access localStorage.');
  // }

  try {
    await verifyTokenOnServer(token);
  } catch (error) {
    handleSessionExpired();
  }
}

function handleSessionExpired() {
  alert("Session expired. You have been logged out.");

  // Adjust the path to your login page using Next.js routing

  // For example, if your login page is at "/login", use:

  // window.location.href = '/login';

  window.location.href = "/";
}

// Run the check when the component mounts (Next.js equivalent to DOMContentLoaded)

checkTokenAndHandleSession();

export {
  verifyTokenOnServer,
  checkTokenAndHandleSession,
  handleSessionExpired,
};
