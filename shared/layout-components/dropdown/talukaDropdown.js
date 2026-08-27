// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';
import fetchdashboardSalesTalukaDropdownData from '@/shared/fetch-apis/dashboardSalesTalukaDropdownData';

const TalukaDropdown = ({ onStateChange, isRequired, submitted, clearSelectionTrigger, p_districtId  }) => {
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        const fetchData = async () => { 
            try {
                const menu = await fetchdashboardSalesTalukaDropdownData(p_districtId);

                const options = menu.map((key) => ({
                    value: key.talukaId,
                    label: key.talukaName,
                }));

                setMenuList(options);

                // Set default selected value
                if (initialLoad && options.length > 0) {
                    const defaultOption = options[0]; // Change this to the desired default option logic
                    setDefaultSelectedValue(defaultOption);
                    onStateChange({
                        talukaId: defaultOption.value,
                        talukaName: defaultOption.label
                    });
                    setIsSelected(true);
                    setInitialLoad(false);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, [p_districtId]);

    const handleChange = (selectedOption) => {
        console.log('selectedOption', selectedOption);
        setIsSelected(true); // User has selected an option
        onStateChange({
            talukaId: selectedOption.value,
            talukaName: selectedOption.label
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
                placeholder="--Select Taluka--"
                onChange={handleChange}
                value={defaultSelectedValue}
            />
            {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select a Taluka</span>}
        </div>
    );
};

export default TalukaDropdown;
