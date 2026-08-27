import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterRegionDistrictShopSubmitAll from "./filter-region-district-shop-submit-all";
import FilterRegionDistrictShopSubmitSrm from "./filter-region-district-shop-submit-srm";
import FilterRegionDistrictShopSubmitDm from "./filter-region-district-shop-submit-dm";

const FilterRegionButtonsDistrictShopSubmitIndex = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [srmId, setSrmId] = useState(null);
    const [srmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [dmName, setDmName] = useState(null);
    const [isDataLoaded, setIsDataLoaded] = useState(false);

    useEffect(() => {
        let intervalId = setInterval(() => {
            const storedSrmId = localStorage.getItem("srmId");
            const storedSrmName = localStorage.getItem("srmName");
            const storedDmId = localStorage.getItem("dmId");
            const storedDmName = localStorage.getItem("dmName");

            if (storedSrmId !== null && storedDmId !== null && storedSrmId !== undefined && storedDmId !== undefined) {
                setSrmId(storedSrmId ? Number(storedSrmId) : 0);
                setSrmName(storedSrmName || "");
                setDmId(storedDmId ? Number(storedDmId) : 0);
                setDmName(storedDmName || "");
                setIsDataLoaded(true);
                clearInterval(intervalId); // Stop checking once data is found
            }
        }, 500);

        return () => clearInterval(intervalId); // Cleanup on unmount
    }, []);

    // useEffect(() => {
    //     let intervalId;
    //     const fetchData = async () => {
    //         const id = localStorage.getItem('srmId');
    //         setSrmId(Number(id));
    //         const name = localStorage.getItem("srmName");
    //         setSrmName(name);
    //         if (id && name) {
    //             if (intervalId) clearInterval(intervalId);
    //         }
    //     };
    //     fetchData();
    //     intervalId = setInterval(fetchData, 1000);
    //     return () => {
    //         if (intervalId) clearInterval(intervalId);
    //     };
    // }, []);

    // useEffect(() => {
    //     let intervalId;
    //     const fetchData = async () => {
    //         const id = localStorage.getItem('dmId');
    //         setDmId(Number(id));
    //         const name = localStorage.getItem("dmName");
    //         setDistrictName(name);
    //         if (id) {
    //             if (intervalId) clearInterval(intervalId);
    //         }
    //     };
    //     fetchData();
    //     intervalId = setInterval(fetchData, 1000);
    //     return () => {
    //         if (intervalId) clearInterval(intervalId);
    //     };
    // }, []);

    const handleSubmit = (values) => {
        console.log("Index filter values: ", values);
        onFilterChange({
            selectedRegion: values.selectedRegion,
            selectedDistrict: values.selectedDistrict,
            selectedShopNo: values.selectedShopNo,
        });
    };

    if (!isDataLoaded) {
        return null; // Prevent rendering until data is loaded
    }

    return (
        <div>
            {srmId === 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitAll
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : srmId > 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitSrm
                    srmId={srmId}
                    srmName={srmName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : srmId === 0 && dmId > 0 ? (
                <FilterRegionDistrictShopSubmitDm
                    dmId={dmId}
                    dmName={dmName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}
        </div>
    );
};

export default FilterRegionButtonsDistrictShopSubmitIndex;
