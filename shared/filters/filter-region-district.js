import React, { useState, useEffect } from "react";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from "../fetch-apis/fetch-dynamic-api/fetchDynamicData";

const RegionDistrictFilter = ({ onFilterChange }) => {
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [srmId, setSrmId] = useState([]);
    const [districtId, setDistrictId] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    // Fetch region data
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                // const data = await fetchdashboardGetRegion();
                // setSrmId(data.data[0] || []);
                // if (data.data[0].length === 0) {
                //     setError("No regions found.");
                // }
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

    // Fetch district data based on selected region
    useEffect(() => {
        if (selectedRegion) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    // const data = await fetchdashboardGetDistrict(selectedRegion);
                    // setDistrictId(data.data[0] || []);
                    // if (data.data[0].length === 0) {
                    //     setError("No districts found for the selected region.");
                    // }
                    const params = {
                        p_regionId: Number(selectedRegion)
                    };

                    const data = await fetchDynamicData(8, params);
                    console.log("district dropdown", data.data);
                    if (data.data) {
                        setDistrictId(
                            data.data && data.data.length > 0 ?
                                [
                                    { districtId: "0", districtName: "All Districts" },
                                    ...data.data.map((shop) => ({
                                        districtId: shop.districtId,
                                        districtName: shop.districtName
                                    }))
                                ]
                                : []
                        );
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

    // Handle region selection
    const handleRegionSelection = (values) => {
        setDistrictId([]);
        setSelectedRegion(values.value);
        setSelectedDistrict(0);  // Reset district when region changes
    };

    // Handle district selection
    const handleDistrictSelection = (values) => {
        debugger;
      //  setShopNo([]);
        setSelectedDistrict(values.value);
        //setSelectedShopNo(0);
        if (values.value === 0) {
            setSelectedDistrict(0);
            //setSelectedShopNo(0);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: 0,
               // selectedShopNo: 0,
            });
        } else {
            setSelectedDistrict(values.value);
            //setSelectedShopNo(0);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: values.value,
               // selectedShopNo: 0,
            });
        }
    };

    // Trigger onFilterChange when region or district is selected
    useEffect(() => {
        if (selectedRegion && selectedDistrict) {
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: selectedDistrict,
            });
        }
    }, [selectedRegion, selectedDistrict, onFilterChange]);

    return (
        <div className='box box-body z-40 flex-row justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Loader */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Error Message */}
            {error && <div className="text-red-600">{error}</div>}

            {/* Region Dropdown */}
            {srmId.length > 0 && (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={srmId}
                    valueKey="regionId"  // Key in data to be used as value
                    labelKey="regionName"  // Key in data to be used as label
                    placeholder="--Select Region--"
                    onSelectionChange={handleRegionSelection}
                />
            )}

            {/* District Dropdown */}
            {districtId.length > 0 && selectedRegion !== 0 && (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={districtId}
                    valueKey="districtId"  // Key in data to be used as value
                    labelKey="districtName"  // Key in data to be used as label
                    placeholder="--Select District--"
                    onSelectionChange={handleDistrictSelection}
                />
            )}

            {/* No Data Found Message */}
            {!isLoading && !error && srmId.length === 0 && (
                <div className="text-gray-600">No region data available.</div>
            )}
        </div>
    );
};

export default RegionDistrictFilter;
