import axios from "axios";

const DashboardGetReportsListForDashboard = async (p_dashboardId) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboard-get-reports-list-for-dashboard`,
            {
                p_dashboardId: Number(p_dashboardId),
            },
            {
                headers: {
                    "Content-Type": "application/json",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data;
        // console.log("searchData", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default DashboardGetReportsListForDashboard;