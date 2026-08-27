// salesFileTypeDropdown.js
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';

const SalesFileTypeDropdown = ({onMenuSelect, isRequired, submitted}) => {
    const [menuList, setMenuList] = useState([
        {value: 1, label: "FL2/FL3 Sales Data"},
        {value: 2, label: "District Wise Sales Data"},
        {value: 3, label: "RV Shop Sales Data"},
    ]);
    const [isSelected, setIsSelected] = useState(false);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);

    const handleMenuChange = (selectedOption) => {
        setIsSelected(true); // User has selected an option
        onMenuSelect({
            fileType: selectedOption.value
        })
    }
    return (
        // 
        <div style={{ minWidth: "200px", position: "relative" }}> 
            <Select
                className={`react-select-container z-10 border-none drop-shadow-md dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder="--Select File Type--"
                // defaultValue={defaultSelectedValue}
                onChange={handleMenuChange}
            />
            {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select File Type first</span>}
        </div>
    );
};

export default SalesFileTypeDropdown;
