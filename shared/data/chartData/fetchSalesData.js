import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchSalesData = async (endpoint, selectedTaluka, selectedDistrict, selectedRegion, startDate,endDate) => {
    try {
        
        const apiUrl = process.env.API_URL;
        console.log("param:",endpoint, selectedTaluka, selectedDistrict, selectedRegion, startDate,endDate);
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/Dashboard_cpe_reportNo1
            {
                "p_regionId": selectedRegion?.regionId || 0,
                "p_districtId": selectedDistrict?.districtId || 0,
                "p_talukaId": selectedTaluka?.talukaId || 0,
                "p_startDate": startDate,
                "p_endDate":endDate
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
