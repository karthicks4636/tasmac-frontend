import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/router';
import Select from 'react-select';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import MultiColorButton from "@/component/multicolorButton";
import styles from './SearchBoxPopup.module.css'; // Import the CSS file
import SearchIcon from '@mui/icons-material/Search';

const SearchBoxPopup = () => {
  const router = useRouter();
  const [menuList, setMenuList] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [portalContainer, setPortalContainer] = useState(null);
  const [menuIsOpen, setMenuIsOpen] = useState(false);
  const selectRef = useRef(null); // Ref for Select component

  useEffect(() => {
    // Fetch data
    const fetchData = async () => {
      try {
        const roleId = localStorage.getItem('roleId');
        const params = { p_roleId: roleId };
        const menu = await fetchDynamicData(25, params);
        const options = menu.data.map((item) => ({
          label: item.title,
          value: item.linkPath,
        }));
        setMenuList(options);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };
    fetchData();
  }, [showPopup]);

  useEffect(() => {

    // Create a div for the portal if it doesn't exist
    let portalDiv = document.getElementById('modal-root');
    if (!portalDiv) {
      portalDiv = document.createElement('div');
      portalDiv.id = 'modal-root';
      document.body.appendChild(portalDiv);
    }
    setPortalContainer(portalDiv);
  }, []);

  useEffect(() => {
    if (showPopup && selectRef.current) {
      setTimeout(() => {
        selectRef.current.focus();
        setMenuIsOpen(true); // Open the dropdown menu
      }, 300);
    }
  }, [showPopup]);

  const handleChange = (selectedOption) => {
    const selectedPath = selectedOption.value;
    router.push(selectedPath);
    handleCloseModal();
  };

  const handleOpenModal = () => setShowPopup(true);
  const handleCloseModal = () => setShowPopup(false);

  const modalContent = showPopup && (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm z-[9999]"
      onClick={handleCloseModal}
    >
      <div
        className={`relative grid grid-col-1 justify-items-center bg-white rounded-md shadow-lg p-6 w-full max-w-sm z-[10000] ${styles.modalEnter}`} // Apply the animation class
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-semibold mb-4 gap-2 flex items-center">
          <SearchIcon />
          Global Search
        </h2>
        <Select
          ref={selectRef} // Assign the ref
          // className="react-select-container min-w-40 dark:text-white"
          className="react-select-container px-1 rounded-md border-4 justify-self-stretch min-w-40 dark:text-white"
          classNamePrefix="react-select"
          options={menuList}
          placeholder="--Search Page--"
          onChange={handleChange}
          menuIsOpen={menuIsOpen} // Ensure dropdown is open
          onMenuClose={() => setMenuIsOpen(false)}
          onMenuOpen={() => setMenuIsOpen(true)}
          styles={{
            control: (baseStyles, state) => ({
              ...baseStyles,
              border: 'none',
            }),
            menu: (baseStyles) => ({
              ...baseStyles,
              animation: `${styles.modalEnter} 0.3s ease-out forwards`, // Apply modalEnter animation
              zIndex: 9999,
              borderRadius: "8px",
              overflow: 'hidden', // Ensures smooth rounded effect  
            }),
            menuList: (baseStyles) => ({
              ...baseStyles,
              borderRadius: '8px', // Rounded corners for menu list inside dropdown
            }),
          }}
        />
      </div>
    </div>
  );

  return (
    <div>
      <MultiColorButton
        id="Global-Search"
        label="Global Search"
        buttonColor="bg-gray-50 hover:bg-gray-100 text-bold text-blue-500 rounded-md min-w-32 w-auto min-h-9"
        onClick={handleOpenModal}
        icon={<SearchIcon />}
      />
      {portalContainer && createPortal(modalContent, portalContainer)}
    </div>
  );
};

export default SearchBoxPopup;
