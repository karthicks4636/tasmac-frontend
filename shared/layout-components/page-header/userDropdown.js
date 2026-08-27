// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';
import fetchUserData from './fetchUserData';

const UserDropdown = ({ onUserChange }) => {
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const roleId = localStorage.getItem('roleId');
                const roleName = localStorage.getItem('roleName');

                const menu = await fetchUserData("roles", "Roles_Name");

                const options = menu.map((key) => ({
                    value: key.RoleId,
                    label: key.Roles_Name == "All" ? "Admin" : key.Roles_Name,
                }));

                setMenuList(options);

                // Find the default selected option based on roleId and roleName
                // const defaultOption = options.find(option => option.value === roleId && option.label === roleName);

                // // If a default option is found, set it as the default selected value
                // if (defaultOption) {
                //     setDefaultSelectedValue(defaultOption);
                // }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    const handleChange = (selectedOption) => {
        console.log('selectedOption', selectedOption);
        onUserChange({
            roleId: selectedOption.value,
            roleName: selectedOption.label
        });
    };

    return (
        <div style={{ minWidth: "200px", position: "relative", zIndex: 48 }}> 
            <Select
                className={`react-select-container z-40 drop-shadow-lg border-none w-200 dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder="--Select Role--"
                // value={defaultSelectedValue}  // Set the default selected value here
                onChange={handleChange}
            />
        </div>
    );
};

export default UserDropdown;
