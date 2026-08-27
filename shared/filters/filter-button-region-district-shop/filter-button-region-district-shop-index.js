import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterButtonRegionDistrictShopAll from "./filter-button-region-district-shop-all";
import FilterButtonRegionDistrictShopDm from "./filter-button-region-district-shop-dm";
import FilterButtonRegionDistrictShopSrm from "./filter-button-region-district-shop-srm";

const FilterButtonRegionDistrictShopIndex = ({ onFilterChange }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [srmId, setSrmId] = useState([]);
    const [SrmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");

    useEffect(() => {
        const filters = {
            selectedRegion,
            selectedDistrict,
            selectedShopNo,
        };

        // Submit only when there are valid changes
        onFilterChange(filters);
    }, [selectedRegion, selectedDistrict, selectedShopNo, onFilterChange]);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('srmId');
            setSrmId(Number(id));
            const name = localStorage.getItem("srmName");
            setSrmName(name);
            if (id && name) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('dmId');
            setDmId(Number(id));
            const name = localStorage.getItem("dmName");
            setDistrictName(name);
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);
 
    return (
        <div>
            {srmId === 0 && dmId === 0 ? (
                <FilterButtonRegionDistrictShopAll
                onFilterChange={({ selectedRegion, selectedDistrict, selectedShopNo }) => {
                    setSelectedRegion(selectedRegion);
                    setSelectedDistrict(selectedDistrict);
                    setSelectedShopNo(selectedShopNo);
                }}
            />
        ) : null}

            {srmId > 0 && dmId === 0 ? (
                <FilterButtonRegionDistrictShopSrm
                srmId={srmId}
                srmName={SrmName}
                onFilterChange={({ selectedRegion, selectedDistrict, selectedShopNo }) => {
                    setSelectedRegion(selectedRegion);
                    setSelectedDistrict(selectedDistrict);
                    setSelectedShopNo(selectedShopNo);
                }}
            />
        ) : null}

            {srmId === 0 && dmId > 0? (
                <FilterButtonRegionDistrictShopDm
                dmId={dmId}
                dmName={districtName}
                onFilterChange={({ selectedRegion, selectedDistrict, selectedShopNo }) => {
                    setSelectedRegion(selectedRegion);
                    setSelectedDistrict(selectedDistrict);
                    setSelectedShopNo(selectedShopNo);
                }}
            />
        ) : null}

        </div>
    );
};

export default FilterButtonRegionDistrictShopIndex;
