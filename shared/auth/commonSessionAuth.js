import { getCookies } from 'cookies-next';

async function checkAndHandleSession() {
  if (typeof window !== "undefined") {
    try {
      const response = await fetch('/api/getCookie');
      const data = await response.json();

      const tasmacCookie = data.tasmacCookie;
      // console.log("TASMAC cookie:", tasmacCookie);

      // if (!tasmacCookie || tasmacCookie === "") {
      //   handleSessionExpired();
      // }
    } catch (error) {
      console.error("Error fetching cookie:", error);
    }
  }
}


function handleSessionExpired() {
  alert("Session expired. You have been logged out.");

  if (window.parent !== window) {
    window.parent.location.href = `${process.env.LOGOUT_URL}`;
  } else {
    window.location.href = `${process.env.LOGOUT_URL}`;
  }
  // Adjust the path to your login page using Next.js routing
  // window.location.href = "/";
}

// Run the check when the component mounts (Next.js equivalent to DOMContentLoaded)
checkAndHandleSession();

export {
  checkAndHandleSession,
  handleSessionExpired,
};
