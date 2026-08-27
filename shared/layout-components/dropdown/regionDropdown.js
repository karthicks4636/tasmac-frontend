// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';
import fetchdashboardSalesRegionDropdownData from '@/shared/fetch-apis/dashboardSalesRegionDropdownData';

const RegionDropdown = ({ onStateChange, isRequired, submitted }) => {
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);

    useEffect(() => {
        const fetchData = async () => { 
            try {
                const menu = await fetchdashboardSalesRegionDropdownData();

                const options = menu.map((key) => ({
                    value: key.SRM_id,
                    label: key.SRM_Name,
                }));

                setMenuList(options);

                // Set default selected value
                if (options.length > 0) {
                    const defaultOption = options[0]; // Change this to the desired default option logic
                    setDefaultSelectedValue(defaultOption);
                    onStateChange({
                        regionId: defaultOption.value,
                        regionName: defaultOption.label
                    });
                    setIsSelected(true);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    const handleChange = (selectedOption) => {
        console.log('selectedOption', selectedOption);
        setIsSelected(true); // User has selected an option
        onStateChange({
            regionId: selectedOption.value,
            regionName: selectedOption.label
        });
        setDefaultSelectedValue(selectedOption);
    };

    // useEffect(() => {
    //     if (clearSelectionTrigger) {
    //         setDefaultSelectedValue(null);
    //         setIsSelected(false);
    //     }
    // }, [clearSelectionTrigger]);

    return (
        <div> 
            <Select
                className={`react-select-container relative z-20 drop-shadow-md border-none dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder="--Select Region--"
                onChange={handleChange}
                value={defaultSelectedValue}
            />
            {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select a Region</span>}
        </div>
    );
};

export default RegionDropdown;
