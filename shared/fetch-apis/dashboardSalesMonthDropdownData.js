import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardSalesMonthDropdownData = async ( ) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboardSalesMonthDropdown`,
            {
                
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data?.data;

        // console.log("month data:", jsonData);
        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchdashboardSalesMonthDropdownData;
