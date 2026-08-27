import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchSalesDataMonth = async (endpoint, selectedTaluka, selectedDistrict, selectedRegion, salesMonth) => {
    try {
        
        const apiUrl = process.env.API_URL;
        console.log("param:",endpoint, selectedTaluka, selectedDistrict, selectedRegion, salesMonth);
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/Dashboard_cpe_reportNo1
            {
                "p_regionId": selectedRegion?.regionId || 0,
                "p_districtId": selectedDistrict?.districtId || 0,
                "p_talukaId": selectedTaluka?.talukaId || 0,
                "saleOfMonth": salesMonth?.monthId,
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

export default fetchSalesDataMonth;
