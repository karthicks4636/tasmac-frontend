// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import Select from 'react-select';

const MonthDropdown = ({ onStateChange, isRequired, submitted }) => {
    // Hardcoded month options
    const monthOptions = [
        { value: 1, label: 'January' },
        { value: 2, label: 'February' },
        { value: 3, label: 'March' },
        { value: 4, label: 'April' },
        { value: 5, label: 'May' },
        { value: 6, label: 'June' },
        { value: 7, label: 'July' },
        { value: 8, label: 'August' },
        { value: 9, label: 'September' },
        { value: 10, label: 'October' },
        { value: 11, label: 'November' },
        { value: 12, label: 'December' }
    ];

    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);

    useEffect(() => {
        // Set default selected value
        if (monthOptions.length > 0) {
            const currentMonthNumber = new Date().getMonth() + 1; // getMonth() returns 0-11, so add 1
            const currentMonthOption = monthOptions.find(option => option.value === currentMonthNumber);

            if (currentMonthOption) {
                setDefaultSelectedValue(currentMonthOption);
                onStateChange({
                    monthId: currentMonthOption.value,
                    monthName: currentMonthOption.label
                });
                setIsSelected(true);
            } else {
                const defaultOption = monthOptions[0]; // Fallback to the first option if current month is not found
                setDefaultSelectedValue(defaultOption);
                onStateChange({
                    monthId: defaultOption.value,
                    monthName: defaultOption.label
                });
                setIsSelected(true);
            }
        }
    }, []);

    const handleChange = (selectedOption) => {
        console.log('selectedOption', selectedOption);
        setIsSelected(true); // User has selected an option
        onStateChange({
            monthId: selectedOption.value,
            monthName: selectedOption.label
        });
        setDefaultSelectedValue(selectedOption);
    };

    return (
        <div>
            <Select
                className={`react-select-container relative min-w-40 z-40 drop-shadow-md border-none dark:text-white`}
                classNamePrefix="react-select"
                options={monthOptions}
                placeholder="--Select Month--"
                onChange={handleChange}
                value={defaultSelectedValue}
            />
            {submitted && isRequired && !isSelected && <span style={{ color: 'red' }}>Please select a Month</span>}
        </div>
    );
};

export default MonthDropdown;
