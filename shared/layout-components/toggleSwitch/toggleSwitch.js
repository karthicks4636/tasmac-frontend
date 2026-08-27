// toggleSwitch.js
import React from 'react';
import styles from "@/styles/toggleSwitch.module.css";

const ToggleSwitch = ({ checked, onChange }) => {
  return (
    <div className={styles['toggle-wrapper']}>
      <input className={styles['toggle-checkbox']} type="checkbox" checked={checked} onChange={onChange} />
      <div className={styles['toggle-container']}>
        <div className={styles['toggle-button']}>
          <div className={styles['toggle-button-circles-container']}>
            {[...Array(12)].map((_, index) => (
              <div key={index} className={styles['toggle-button-circle']}></div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ToggleSwitch;
