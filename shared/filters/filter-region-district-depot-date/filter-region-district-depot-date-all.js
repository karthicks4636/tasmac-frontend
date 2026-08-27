import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

const FilterRegionDistrictDepotAll = ({ onFilterChange }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [srmId, setSrmId] = useState([]);
    const [districtId, setDistrictId] = useState([]);
    const [depots, setDepots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (initialLoad && selectedDistrict !== null && selectedDepot !== null && selectedRegion !== null) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDepot, selectedDistrict, selectedRegion]);

    // Fetch regions on mount
    useEffect(() => {
        const fetchRegions = async () => {
            setIsLoading(true);
            setError("");
            try {
                const data = await fetchDynamicData(9);
                if (data.data) {
                    setSrmId(data.data);
                } else if (data.response && data.status === false) {
                    console.error("Region dropdown error:", data?.response?.data);
                    setError("Failed to load regions");
                } else {
                    console.error("Region dropdown error:", data.message);
                    setError("Failed to load regions");
                }
            } catch (error) {
                setError("Failed to fetch regions.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchRegions();
    }, []);

    // Fetch districts when region changes
    useEffect(() => {
        if (selectedRegion) {
            const fetchDistricts = async () => {
                setIsLoading(true);
                setError("");
                try {
                    const params = {
                        p_regionId: Number(selectedRegion)
                    };

                    const data = await fetchDynamicData(8, params);
                    if (data.data) {
                        setDistrictId([
                            { districtId: "0", districtName: "All Districts" },
                            ...data.data.map(item => ({
                                districtId: item.districtId,
                                districtName: item.districtName
                            }))
                        ]);
                        setSelectedDistrict(0); // Reset district selection
                        setDepots([]); // Clear depots
                    } else if (data.response && data.status === false) {
                        console.error("District dropdown error:", data?.response?.data);
                        setError("Failed to load districts");
                    } else {
                        console.error("District dropdown error:", data.message);
                        setError("Failed to load districts");
                    }
                } catch (error) {
                    setError("Failed to fetch districts.");
                    console.error(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchDistricts();
        }
    }, [selectedRegion]);

    // Fetch depots when district changes
    useEffect(() => {
        if (selectedDistrict && selectedDistrict !== 0) {
            const fetchDepots = async () => {
                setIsLoading(true);
                setError("");

                try {
                    const params = {
                        p_districtId: Number(selectedDistrict)
                    };

                    const data = await fetchDynamicData(121, params);
                    if (data.data) {
                        setDepots([
                            { depotId: "0", depotName: "All Depots" },
                            ...data.data.map(item => ({
                                depotId: item.depotId,
                                depotName: item.depotName
                            }))
                        ]);
                        setSelectedDepot(0); // Reset depot selection
                    } else if (data.response && data.status === false) {
                        console.error("Depot dropdown error:", data?.response?.data);
                        setError("Failed to load depots");
                    } else {
                        console.error("Depot dropdown error:", data.message);
                        setError("Failed to load depots");
                    }
                } catch (error) {
                    setError("Failed to fetch depots.");
                    console.error(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchDepots();
        } else {
            setDepots([]);
            setSelectedDepot(0);
        }
    }, [selectedDistrict]);

    const handleRegionSelection = (values) => {
        setSelectedRegion(values.value);
        setSelectedDistrict(0);
        setSelectedDepot(0);
        onFilterChange({
            selectedRegion: values.value,
            selectedDistrict: 0,
            selectedDepot: 0,
        });
    };

    const handleDistrictSelection = (values) => {
        setSelectedDistrict(values.value);
        setSelectedDepot(0);
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: values.value,
            selectedDepot: 0,
        });
    };

    const handleDepotSelection = (values) => {
        setSelectedDepot(values.value);
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedDepot: values.value,
        });
    };

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedDepot: selectedDepot,
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Loading Indicator */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Error Message */}
            {error && <div className="text-red-600">{error}</div>}

            {/* Region Dropdown */}
            <GenericDropdown
                classProp={`min-w-40`}
                data={srmId}
                valueKey="regionId"
                labelKey="regionName"
                placeholder="--Select Region--"
                onSelectionChange={handleRegionSelection}
                disabled={isLoading || srmId.length === 0}
            />

            {/* District Dropdown */}
            {selectedRegion !== 0 && (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={districtId}
                    valueKey="districtId"
                    labelKey="districtName"
                    placeholder="--Select District--"
                    onSelectionChange={handleDistrictSelection}
                    disabled={isLoading || districtId.length === 0}
                />
            )}

            {/* Depot Dropdown */}
            {selectedDistrict !== 0 && (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={depots}
                    valueKey="depotId"
                    labelKey="depotName"
                    placeholder="--Select Depot--"
                    onSelectionChange={handleDepotSelection}
                    disabled={isLoading || depots.length === 0}
                />
            )}

            {/* No Data Message */}
            {!isLoading && !error && srmId.length === 0 && (
                <div className="text-gray-600">No region data available.</div>
            )}
        </div>
    );
};

export default FilterRegionDistrictDepotAll;