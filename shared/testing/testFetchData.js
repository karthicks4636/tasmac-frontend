// testFetchData.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const testFetchData = async (endpoint, p_supplierName, p_LiquorType) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        if(p_LiquorType){
            const response = await axios.post(
                `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/testCombinedChart
                {
                    p_supplierName: p_supplierName,
                    p_LiquorType: p_LiquorType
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

        } else {
            const response = await axios.post(
                `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/testCombinedChart
                {
                    p_supplierName: p_supplierName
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
            
        }

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default testFetchData;