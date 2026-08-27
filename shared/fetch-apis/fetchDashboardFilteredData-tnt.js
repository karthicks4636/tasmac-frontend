// shared\fetch-apis\fetchDashboardFilteredData.js
import axios from "axios";

const fetchDashboardFilteredDatatnt = async (reportId, params) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/tnt-filter-report`, 
            {
                "reportId": reportId,
                "params": Array.isArray(params) === true ? params : [params],
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data;

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
        return error;
    }
};

export default fetchDashboardFilteredDatatnt;