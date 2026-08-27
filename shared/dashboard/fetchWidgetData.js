import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchWidgetData = async (dashboardWidgets) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/commonGetDashboardWidgets`, // http://172.20.1.219:3050/Dashboard_cpe_reportNo1
            {
                dashboardWidgets: dashboardWidgets
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data.data;
        console.log("Widget Data", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchWidgetData;