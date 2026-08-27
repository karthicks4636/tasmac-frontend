import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchdashboardReportRvShopSaleMonthlyComparisionV1Data = async (isDistrict, conId, saleOfMonth) => {
    try {
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/sales-apis/dashboardReportRvShopSaleMonthlyComparisionV1`,
            {
                isDistrict: isDistrict,
                conId: conId,
                saleOfMonth: saleOfMonth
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

export default fetchdashboardReportRvShopSaleMonthlyComparisionV1Data;
