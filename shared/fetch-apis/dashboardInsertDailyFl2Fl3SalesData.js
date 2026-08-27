import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardInsertDailyFl2Fl3SalesData = async (p_Depot_id, p_DM_id, p_SRM_id, p_DATE, p_FL2_FL3_IMFS_volume_sold, p_FL2_FL3_IMFS_Sales_value, p_FL2_FL3_Beer_volume_sold, p_FL2_FL3_Beer_Sales_value, p_FL2_FL3_Total_Sales_Values) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboardInsertDailyFl2Fl3Sales`,
            {
                p_Depot_id: p_Depot_id,
                p_DM_id: p_DM_id,
                p_SRM_id: p_SRM_id,
                p_DATE: p_DATE,
                p_FL2_FL3_IMFS_volume_sold: p_FL2_FL3_IMFS_volume_sold,
                p_FL2_FL3_IMFS_Sales_value: p_FL2_FL3_IMFS_Sales_value,
                p_FL2_FL3_Beer_volume_sold: p_FL2_FL3_Beer_volume_sold,
                p_FL2_FL3_Beer_Sales_value: p_FL2_FL3_Beer_Sales_value,
                p_FL2_FL3_Total_Sales_Values: p_FL2_FL3_Total_Sales_Values
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    // Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data.data;

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchdashboardInsertDailyFl2Fl3SalesData;
