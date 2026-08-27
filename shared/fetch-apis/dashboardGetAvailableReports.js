// shared\fetch-apis\dashboardGetAvailableReports.js
import axios from "axios";

const DashboardGetAvailableReports = async ( p_reportId ) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboard-get-available-reports`,
            {
                "p_reportId": Number(p_reportId)
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data;

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default DashboardGetAvailableReports;
