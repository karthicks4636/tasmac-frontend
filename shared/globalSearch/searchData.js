import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchSearchData = async (p_roleId) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/GetGlobalSearchByRole`, // http://172.20.1.219:3050/GetGlobalSearchByRole
            {p_roleId:p_roleId},
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data.data[0];
        console.log("searchData", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchSearchData;