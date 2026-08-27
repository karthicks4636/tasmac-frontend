import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const fetchJsonData = async (selectedCompany, selectedProduct, selectedLine, startDate, endDate) => {
    try {
        const apiUrl = process.env.API_URL;
        const token = localStorage.getItem("token");

        const product = selectedProduct === 0 ? 0 : selectedProduct.productId;
        const company = selectedCompany === 0 ? 0 : selectedCompany.plantId;
        const line = selectedLine === 0 ? 0 : selectedLine.lineId;

        const response = await axios.post(
            `${apiUrl}/getDashboardJsonDataWithCondition`,
            {
                plantId: company,
                productId: product,
                lineId: line,
                fromDate: startDate.toISOString().split("T")[0],
                toDate: endDate.toISOString().split("T")[0]
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data;
        console.log("jsonData", jsonData);

        return jsonData;

    } catch (error) {
        console.error("Error fetching data:", error);
    }
};

export default fetchJsonData;