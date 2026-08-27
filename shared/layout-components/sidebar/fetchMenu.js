import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchMenu = async (endpoint, roleId) => {
    try {
        // debugger;
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/GetDashboardMenuItemsByRole
            {p_roleId:roleId},
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        // const jsonData = response?.data.data[0][0];
        const jsonData = response?.data.data;
        console.log("jsonData", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchMenu;