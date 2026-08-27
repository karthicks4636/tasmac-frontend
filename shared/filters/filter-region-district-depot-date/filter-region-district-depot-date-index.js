import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterRegionDistrictDepotAll from "./filter-region-district-depot-date-all";
import FilterRegionDistrictDepotSrm from "./filter-region-district-depot-date-srm";
import FilterRegionDistrictDepotDm from "./filter-region-district-depot-date-dm";

const FilterRegionDistrictDepotIndex = ({ onFilterChange }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDepot, setSelectedDepot] = useState(null);
    const [srmId, setSrmId] = useState([]);
    const [SrmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");

    useEffect(() => {
        const filters = {
            selectedRegion,
            selectedDistrict,
            selectedDepot,
        };

        // Submit only when there are valid changes
        onFilterChange(filters);
    }, [selectedRegion, selectedDistrict, selectedDepot, onFilterChange]);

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
                <FilterRegionDistrictDepotAll
                    onFilterChange={({ selectedRegion, selectedDistrict, selectedDepot }) => {
                        setSelectedRegion(selectedRegion);
                        setSelectedDistrict(selectedDistrict);
                        setSelectedDepot(selectedDepot);
                    }}
                />
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <FilterRegionDistrictDepotSrm
                    srmId={srmId}
                    srmName={SrmName}
                    onFilterChange={({ selectedRegion, selectedDistrict, selectedDepot }) => {
                        setSelectedRegion(selectedRegion);
                        setSelectedDistrict(selectedDistrict);
                        setSelectedDepot(selectedDepot);
                    }}
                />
            ) : null}

            {srmId === 0 && dmId > 0 ? (
                <FilterRegionDistrictDepotDm
                    dmId={dmId}
                    dmName={districtName}
                    onFilterChange={({ selectedRegion, selectedDistrict, selectedDepot }) => {
                        setSelectedRegion(selectedRegion);
                        setSelectedDistrict(selectedDistrict);
                        setSelectedDepot(selectedDepot);
                    }}
                />
            ) : null}
        </div>
    );
};

export default FilterRegionDistrictDepotIndex;