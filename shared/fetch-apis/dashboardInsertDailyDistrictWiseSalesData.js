import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardInsertDailyDistrictWiseSalesData = async (p_SRM_id, p_DM_Office_id, p_Date, p_month, p_year, p_imfs_sold_volume_cases, p_imfs_sales_value, p_beer_sold_volume_cases, p_beer_sales_value, p_total_sales_value, p_fy_year) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");
        const response = await axios.post(
            `${apiUrl}/dashboardInsertDailyDistrictWiseSales`,
            {
                p_SRM_id: p_SRM_id,
                p_DM_Office_id: p_DM_Office_id,
                p_Date: p_Date,
                p_month: p_month,
                p_year: p_year,
                p_imfs_sold_volume_cases: p_imfs_sold_volume_cases,
                p_imfs_sales_value: p_imfs_sales_value,
                p_beer_sold_volume_cases: p_beer_sold_volume_cases,
                p_beer_sales_value: p_beer_sales_value,
                p_total_sales_value: p_total_sales_value,
                p_fy_year: p_fy_year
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

export default fetchdashboardInsertDailyDistrictWiseSalesData;
