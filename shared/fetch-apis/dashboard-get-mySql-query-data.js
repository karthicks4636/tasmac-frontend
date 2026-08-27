import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const FetchDashboardMySqlQueryData = async (param) => {

    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/utility/tnt-utility-run-select-query`,
            {
                "serverName": param.serverName,
                "dbName": param.dbName,
                "queryString": param.queryString,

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

export default FetchDashboardMySqlQueryData;
