// fetchLandingPage.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const FetchLandingPage = async (roleId, isDashboard) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/getLandingPage`, // http://172.20.1.219:3050/GetGlobalSearchByRole
            {
                roleId:roleId,
                isDashboard:isDashboard
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data[0];
        console.log("landing data:", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default FetchLandingPage;