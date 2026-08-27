import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchSalesData = async (endpoint, selectedDistrict, selectedRegion, selectedMonth) => {
    try {
        // debugger;
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/Dashboard_cpe_reportNo1
            {
                "isDistrict": selectedDistrict ? 1 : 0,
                "conId": selectedDistrict ? selectedDistrict.districtId : selectedRegion.regionId,
                "saleOfMonth": selectedMonth.monthId,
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

export default fetchSalesData;