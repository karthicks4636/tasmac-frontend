// Import necessary modules
import Link from 'next/link';
import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Select from 'react-select';
// import {SearchMenuList} from './searchMenuList';
import fetchSearchData from './searchData';

const SearchBox = () => {
  const router = useRouter();
  const [menList, setMenuList] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try{
        const roleId = localStorage.getItem('roleId');
        const menu = await fetchSearchData(roleId);
        const options = menu.map((key) => ({
          label: key.title,
          value: key.linkPath,
        }));
        setMenuList(options);
      }catch(error){
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  },[]);

  const handleChange = (selectedOption) => {
    const selectedPath = selectedOption.value;
    // window.location.href = selectedPath;
    router.push(selectedPath);
  };

  return (
    <div style={{ position: "relative", zIndex: 12000 }}>
      <Select
        className="react-select-container min-w-40 dark:text-white"
        classNamePrefix="react-select"
        options={menList}
        placeholder="--Search Page--"
        onChange={handleChange}
      />
    </div>
  );
};

export default SearchBox;