import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import FilterButtonRegionDistrictDepotSubmitSrm from "./filter-button-region-district-depot-submit-srm";
import FilterButtonRegionDistrictDepotSubmitAll from "./filter-button-region-district-depot-submit-all";
import FilterButtonRegionDistrictDepotSubmitDm from "./filter-button-region-district-depot-submit-dm";

const FilterButtonRegionDistrictDepotSubmitIndex = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [srmId, setSrmId] = useState([]);
    const [SrmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [depotId, setDepotId] = useState(null);
    const [depotName, setDepotName] = useState("");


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

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('depotId');
            setDepotId(Number(id));
            const name = localStorage.getItem("depotName");
            setDepotName(name);
         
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
            selectedDepot: values.selectedDepot,
        });
    };

    return (
        <div>
            {srmId === 0 && dmId === 0 ? (
                <FilterButtonRegionDistrictDepotSubmitAll
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <FilterButtonRegionDistrictDepotSubmitSrm
                    srmId={srmId}
                    srmName={SrmName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

            {srmId === 0 && dmId > 0 ? (
                <FilterButtonRegionDistrictDepotSubmitDm
                    dmId={dmId}
                    dmName={districtName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null}

           {/*  { depotId > 0 ? (
                <FilterButtonRegionDistrictDepotSubmit
                    depotId={depotId}
                    depotName={depotName}
                    onFilterChange={handleSubmit}
                    loading={loading}
                    handleCancelFetch={handleCancelFetch}
                />
            ) : null} */}

        </div>
    );
};

export default FilterButtonRegionDistrictDepotSubmitIndex;
