// timeRangeDropdown.js
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';

const TimeRangeDropdown = ({onMenuSelect}) => {
    const [menuList, setMenuList] = useState([
        {value: "1", label: "Last 3 Months"},
        {value: "2", label: "Last 6 Months"},
        {value: "3", label: "Last 9 Months"},
        {value: "4", label: "Last Financial Year"},
        {value: "5", label: "Current Financial Year"},
    ]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState({value: "5", label: "Current Financial Year"});

    const handleMenuChange = (selectedOption) => {
        onMenuSelect({
            timeRange: selectedOption.value
        })
    }
    return (
        // 
        <div style={{ minWidth: "200px", position: "relative" }}> 
            <Select
                className={`react-select-container z-10 w-200 dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                // placeholder="--Select User--"
                defaultValue={defaultSelectedValue}
                onChange={handleMenuChange}
            />
        </div>
    );
};

export default TimeRangeDropdown;
