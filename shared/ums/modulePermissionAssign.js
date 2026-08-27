// modulePermissionAssign.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const modulePermissionAssign = async (endpoint, roleId, moduleId, permission) => {
    try {
        // debugger;
        const apiUrl = process.env.API_URL;
        // const token = localStorage.getItem("token");

        if (endpoint === "dashboardModulePermissionAssign" || endpoint === "dashboardLandingPermissionAssign") {
            const response = await axios.post(
                `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/GetDashboardMenuItemsByRole
                {
                    p_roleId: roleId,
                    p_moduleId: moduleId,
                    permission: permission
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
        else {
            const response = await axios.post(
                `${apiUrl}/${endpoint}`, // http://172.20.1.219:3050/GetDashboardMenuItemsByRole
                {
                    p_roleId: roleId,
                    p_reportId: moduleId,
                    permission: permission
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

export default modulePermissionAssign;