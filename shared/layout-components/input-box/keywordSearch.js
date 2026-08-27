// keywordSearch.js
import React from 'react';
import styles from "@/styles/zoom.module.css";

const KeywordSearchBox = ({ placeholder, className, name, ...props }) => {
  return (
    <input
      type="text"
      autoComplete="off"
      name={name}
      className={`${styles.input} ${className}`}
      placeholder={placeholder}
      {...props} // Spread the additional props here
    />
  );
};

export default KeywordSearchBox;
