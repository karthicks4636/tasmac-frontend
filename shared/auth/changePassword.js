import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
import { useRouter } from 'next/router';

const changePassword = async (username, oldPassword, newPassword) => {
    
    try {
        debugger;
        const apiUrl = process.env.API_URL;
        const token = localStorage.getItem("token");

        const response = await axios.post(
            `${apiUrl}/userPasswordChange`,
            {
                username: username,
                oldPassword: oldPassword,
                newPassword: newPassword,
            },
            {
                headers: {
                    "Content-Type": "application/x-www-form-urlencoded",
                    Authorization: `Bearer ${token}`,
                },
            }
        );
        const jsonData = response?.data.data[0][0];
        console.log(jsonData);
        return jsonData;
        

    } catch (error) {
        console.error("Error changing password:", error);
        // alert("Failed to change password");
    }
};

export default changePassword;