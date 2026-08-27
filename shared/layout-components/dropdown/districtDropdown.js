// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';
import fetchdashboardSalesDistrictDropdownData from '@/shared/fetch-apis/dashboardSalesDistrictDropdownData';

const DistrictDropdown = ({ onStateChange, isRequired, submitted, clearSelectionTrigger, p_regionId  }) => {
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        const fetchData = async () => { 
            try {
                const menu = await fetchdashboardSalesDistrictDropdownData(p_regionId);

                const options = menu.map((key) => ({
                    value: key.districtId,
                    label: key.districtName,
                }));

                setMenuList(options);

                // Set default selected value
                if (initialLoad && options.length > 0) {
                    const defaultOption = options[0]; // Change this to the desired default option logic
                    setDefaultSelectedValue(defaultOption);
                    onStateChange({
                        districtId: defaultOption.value,
                        districtName: defaultOption.label
                    });
                    setIsSelected(true);
                    setInitialLoad(false);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, [p_regionId]);

    const handleChange = (selectedOption) => {
        console.log('selectedOption', selectedOption);
        setIsSelected(true); // User has selected an option
        onStateChange({
            districtId: selectedOption.value,
            districtName: selectedOption.label
        });
        setDefaultSelectedValue(selectedOption);
    };

    useEffect(() => {
        if (clearSelectionTrigger) {
            setDefaultSelectedValue(null);
            setIsSelected(false);
        }
    }, [clearSelectionTrigger]);

    return (
        <div> 
            <Select
                className={`react-select-container relative z-20 drop-shadow-md border-none dark:text-white`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder="--Select District--"
                onChange={handleChange}
                value={defaultSelectedValue}
            />
            {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select a District</span>}
        </div>
    );
};

export default DistrictDropdown;
