
import React, { useState, useEffect } from 'react';
import Select from 'react-select';

const GenericDropdown = ({ 
  data = [], 
  onSelectionChange, 
  valueKey = "value", 
  labelKey = "label", 
  placeholder = "--Select--", 
  isRequired = false, 
  submitted = false,
  classProp 
}) => {
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);

    // Transform the incoming data into the required format based on valueKey and labelKey
    useEffect(() => {
        if (data.length > 0) {
            const options = data.map((item) => ({
                value: item[valueKey],
                label: item[labelKey],
            }));

            setMenuList(options);

            // Set default selected value (first option by default)
            // if (options.length > 0) {
            //     const defaultOption = options[0];
            //     setDefaultSelectedValue(defaultOption);
            //     onSelectionChange(defaultOption); // Trigger callback with default option
            //     setIsSelected(true);
            // }
        }
    }, [data, valueKey, labelKey, onSelectionChange]);

    const handleChange = (selectedOption) => {
        setIsSelected(true);
        onSelectionChange(selectedOption); // Call the provided callback with the selected option
        setDefaultSelectedValue(selectedOption);
    };

    return (
        <div>
            <Select
                className={`react-select-container relative z-40 drop-shadow-md border-none dark:text-white ${classProp}`}
                classNamePrefix="react-select"
                options={menuList}
                placeholder={placeholder}
                onChange={handleChange}
                // value={defaultSelectedValue}
            />
            {submitted && isRequired && !isSelected && (
                <span style={{ color: 'red' }}>Please make a selection</span>
            )}
        </div>
    );
};

export default GenericDropdown;
