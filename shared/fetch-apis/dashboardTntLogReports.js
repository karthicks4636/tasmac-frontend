import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardTntLogReports = async (startDateTime, p_responseTime) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/tnt-log-access-reports`,
            {
                "startDateTime": startDateTime,
                "p_responseTime": p_responseTime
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

export default fetchdashboardTntLogReports;
