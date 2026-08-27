import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterRegionDistrictShopSubmitAll from "./filter-region-district-shop-submit-all";
import FilterRegionDistrictShopSubmitSrm from "./filter-region-district-shop-submit-srm";
import FilterRegionDistrictShopSubmitDm from "./filter-region-district-shop-submit-dm";

const FilterRegionDistrictShopSubmitIndex = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [srmId, setSrmId] = useState([]);
    const [SrmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");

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

    const handleSubmit = (values) => {
        console.log("Index filter values: ", values);
        onFilterChange({
            selectedRegion: values.selectedRegion,
            selectedDistrict: values.selectedDistrict,
            selectedShopNo: values.selectedShopNo,
        });
    };

    return (
        <div>
            {srmId === 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitAll
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <FilterRegionDistrictShopSubmitSrm
                    srmId={srmId}
                    srmName={SrmName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

            {srmId === 0 && dmId > 0? (
                <FilterRegionDistrictShopSubmitDm
                    dmId={dmId}
                    dmName={districtName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

        </div>
    );
};

export default FilterRegionDistrictShopSubmitIndex;
