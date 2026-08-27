import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const DashboardLandingFetchMenusAndParentIds = async (inputParentId, inputRoleId) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboard-landing-fetchMenusAndParentIds`,
            {
                inputParentId: Number(inputParentId),
                inputRoleId: Number(inputRoleId)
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

export default DashboardLandingFetchMenusAndParentIds;