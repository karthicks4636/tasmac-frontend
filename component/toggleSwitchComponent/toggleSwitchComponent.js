import React, { useState } from "react";
import styles from "./ToggleSwitch.module.css"; // Import the CSS module

const ToggleSwitch = ({ onToggle, labelOn = "Not", labelOff = "Loaded" }) => {
    const [isChecked, setIsChecked] = useState(false);

    const handleChange = () => {
        setIsChecked(!isChecked);
        if (onToggle) {
            onToggle(!isChecked);
        }
    };

    return (
        <label htmlFor="filter" className={styles.switch} aria-label="Toggle Filter">
            <input
                type="checkbox"
                id="filter"
                className={styles.input}
                checked={isChecked}
                onChange={handleChange}
            />
            {/* <span className="select-none">{isChecked ? labelOn : labelOff}</span> */}
            <span className="select-none">{labelOn}</span>
            <span className="select-none">{labelOff}</span>
        </label>
    );
};

export default ToggleSwitch;
