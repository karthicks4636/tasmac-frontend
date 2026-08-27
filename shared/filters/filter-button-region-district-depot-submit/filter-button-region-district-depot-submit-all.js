import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';
import GenericDropdown from "@/component/generic-dropdown/generic-dropdown";

const FilterButtonRegionDistrictDepotSubmitAll = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [srmId, setSrmId] = useState([]);
    const [districtId, setDistrictId] = useState([]);
    const [depotId, setDepotId] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);
    const [depotName, setDepotName] = useState([]);


    useEffect(() => {
        if (
            initialLoad &&
            selectedDistrict !== null &&
            selectedDepot !== null &&
            selectedRegion !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDepot, selectedDistrict, selectedRegion]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const data = await fetchDynamicData(9);

                console.log("region dropdown", data);
                if (data.data) {
                    setSrmId(data.data);
                } else if (data.response && data.status === false) {
                    console.error("region dropdown error:", data?.response?.data);
                } else {
                    console.error("region dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch regions.");
                console.log(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (selectedRegion) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    const params = {
                        p_regionId: Number(selectedRegion)
                    };

                    const data = await fetchDynamicData(8, params);
                    console.log("district dropdown", data.data);
                    if (data.data) {
                        setDistrictId(data.data);
                    } else if (data.response && data.status === false) {
                        console.error("district dropdown error:", data?.response?.data);
                    } else {
                        console.error("district dropdown error:", data.message);
                    }
                } catch (error) {
                    setError("Failed to fetch districts.");
                    console.log(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [selectedRegion]);

    useEffect(() => {
        if (selectedDistrict) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                
                try {
                    const params = {
                        p_districtId: Number(selectedDistrict)
                    };

                    const data = await fetchDynamicData(121, params);
                    setDepotId(data.data || []);
                    console.log("depot dropdown", data);
                    if (data.data) {
                        setDepotId(data.data);
                    } else if (data.response && data.status === false) {
                        console.error("depot dropdown error:", data?.response?.data);
                    } else {
                        console.error("depot dropdown error:", data.message);
                    }
                } catch (error) {
                    setError("Failed to fetch depot.");
                    console.error(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [selectedDistrict]);

    const handleRegionSelection = (values) => {
        setDistrictId([]);
        setSelectedRegion(values.regionId);
        setSelectedDistrict(0);
        setSelectedDepot(0);
    };

    const handleDistrictSelection = (values) => {
        setDepotId([]);
        setSelectedDistrict(values.value);
        setSelectedDepot(0);
    };

    const handleDepotSelection = (values) => {
        setSelectedDepot(values.value);
    };

    // useEffect(() => {
    //     handleSubmit();
    // }, [selectedRegion, selectedDistrict, selectedShopNo]);

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedDepot: selectedDepot
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Display Loader */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Display Error Message */}
            {error && <div className="text-red-600">{error}</div>}
            {/* Region Dropdown */}
            {srmId.length > 0 ?
                (srmId.map((region) => (
                    <MultiColorButton
                        key={region.regionId}
                        id={`${region.regionName}-button`}
                        label={region.regionName}
                        buttonColor={`${selectedRegion === region.regionId
                            ? "bg-orange-600 hover:bg-orange-600"
                            : "bg-orange-400 hover:bg-orange-300 active:scale-90"
                            } w-auto min-w-28`}
                        // onClick={() => selectedRegion !== region.regionId ? handleRegionSelection(region) : null}
                        onClick={() => selectedRegion !== region.regionId ? handleRegionSelection(region) : null}
                    />
                ))) : null}

            {/* District Dropdown */}
            {districtId.length > 0 && selectedRegion !== 0 && (
                <>
                    <GenericDropdown
                        classProp={`min-w-40`}
                        data={districtId}
                        valueKey="districtId" // Key in data to be used as value
                        labelKey="districtName" // Key in data to be used as label
                        placeholder="--Select District--"
                        onSelectionChange={handleDistrictSelection}
                    />

                    {/* depot Number Dropdown */}
                    {selectedDistrict && depotId.length > 0 ? (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={depotId}
                            valueKey="depotId" // Key in data to be used as value
                            labelKey="depotName" // Key in data to be used as label
                            placeholder="--Select Depot--"
                            onSelectionChange={handleDepotSelection}
                        />
                    ) : null}
                </>
            )}

            <div className="flex flex-wrap gap-2">
                <MultiColorButton
                    id="buttonSubmit"
                    label="Submit"
                    buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                    onClick={handleSubmit}
                    // disabled={isSubmitDisabled}
                    loading={loading}
                />
                {loading &&
                    <MultiColorButton
                        id="CancelSubmit"
                        label="Cancel"
                        buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                        onClick={handleCancelFetch}
                        disabled={!loading}
                        // loading={!isLoading}
                        icon={<CancelIcon />}
                    />
                }
            </div>

            {/* No Data Found Message */}
            {!isLoading && !error && srmId.length === 0 && (
                <div className="text-gray-600">No region data available.</div>
            )}
        </div>
    );
};

export default FilterButtonRegionDistrictDepotSubmitAll;
