async function fetchCurrentUser() {
  if (typeof window !== "undefined") {
    try {
      const response = await fetch('/api/getCurrentUser');
      const data = await response.json();

      const tasmacCookie = data.tasmacCookie;
       console.log("TASMAC cookie:", tasmacCookie);

      if (!tasmacCookie || tasmacCookie === "") {
        return ("User not found");
      }

      return tasmacCookie;
    } catch (error) {
      console.error("Error fetching cookie:", error);
    }
  }
}

export default fetchCurrentUser;