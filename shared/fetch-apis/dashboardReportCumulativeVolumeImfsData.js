import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardReportCumulativeVolumeImfsData = async (regionId, saleOfMonth) => {
    try {
        debugger;
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboardReportCumulativeVolumeImfs`,
            {
                "regionId": regionId.regionId,
                "saleOfMonth": saleOfMonth.monthId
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
    }
};

export default fetchdashboardReportCumulativeVolumeImfsData;
