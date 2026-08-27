// staticDropdown.js
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';

const StaticDropdownParamFilter = ({data, category, onMenuSelect, id, placeholder, isRequired, submitted}) => {
    const [menuList, setMenuList] = useState(null);
    const [isMenuUpdated, setIsMenuUpdated] = useState(false);
    const [selectOption, setSelectOption] = useState(null);
    const [isSelected, setIsSelected] = useState(false);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);

    useEffect(() => {
        // Reset the menu list and selection when the id (filterReset) changes
        setMenuList(null);
        setSelectOption(null);
        setIsMenuUpdated(false);
    }, [id]);

    useEffect(() => {
        try {
            if (data && data.length > 0 && !isMenuUpdated) {
                const filter = [...new Set(data.map(item => item[category]))];
                console.log('Filter:', filter);
                const filterOptions = filter.map(value => ({
                    value,
                    label: value,
                }));
                filterOptions.unshift({ value: '', label: 'Select All' }); // Add static option
                setMenuList(filterOptions);
                setIsMenuUpdated(true);
            }
        } catch (error) {
            console.error('Error processing data in static dropdown:', error);
        }
    }, [data, category, isMenuUpdated]);

    const handleMenuChange = (selectedOption) => {
        // Check if any selected option has an empty string value
        if (selectedOption.some(option => option.value === '')) {
            selectedOption = [{ value: '', label: 'Select All' }]; // If an empty string is selected, keep only that selection
        }
        setSelectOption(selectedOption);
        onMenuSelect({
            filterSelection: selectedOption
        })
    }
    return (
        // 
        <div> 
            <Select
                className={`react-select-container min-w-40 z-10 border-none drop-shadow-md dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder={placeholder || "--Select Category--"}
                // defaultValue={defaultSelectedValue}
                value={selectOption}
                onChange={handleMenuChange}
                isMulti={true}
            />
            {/* {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select File Type first</span>} */}
        </div>
    );
};

export default StaticDropdownParamFilter;
