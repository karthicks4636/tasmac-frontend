// shared\fetch-apis\dashboardGetUserData.js
// import dynamic from "next/dynamic";
// import React, { Component } from "react";
import axios from "axios";

const DashboardGetUserData = async ( p_userId ) => {
    try {
        const apiUrl = process.env.API_URL;
        const convertedUserId = Number(p_userId);
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboard-get-user-data`,
            {
                "p_userId": convertedUserId,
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

export default DashboardGetUserData;
