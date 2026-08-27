import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardInsertDailyRvShopSalesData = async (p_district_name, p_shop_no, p_date, p_imfs_1000_ml_bottles, p_imfs_750_ml_bottles, p_imfs_375_ml_bottles, p_imfs_180_ml_bottles, p_beer_650_ml_bottles, p_beer_325_plus_500_ml_bottles, p_imfs_sales_value, p_beer_sales_value, p_imfs_sales_cases, p_beer_sales_cases, p_total_sales_value_imfs_beer) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/dashboardInsertDailyRvShopSales`,
            {
                p_district_name: p_district_name,
                p_shop_no: p_shop_no,
                p_date: p_date,
                p_imfs_1000_ml_bottles: p_imfs_1000_ml_bottles,
                p_imfs_750_ml_bottles: p_imfs_750_ml_bottles,
                p_imfs_375_ml_bottles: p_imfs_375_ml_bottles,
                p_imfs_180_ml_bottles: p_imfs_180_ml_bottles,
                p_beer_650_ml_bottles: p_beer_650_ml_bottles,
                p_beer_325_plus_500_ml_bottles: p_beer_325_plus_500_ml_bottles,
                p_imfs_sales_value: p_imfs_sales_value,
                p_beer_sales_value: p_beer_sales_value,
                p_imfs_sales_cases: p_imfs_sales_cases,
                p_beer_sales_cases: p_beer_sales_cases,
                p_total_sales_value_imfs_beer: p_total_sales_value_imfs_beer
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

export default fetchdashboardInsertDailyRvShopSalesData;
