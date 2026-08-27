import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
// import fetchdashboardGetDistrict from '@/shared/fetch-apis/dashboardGetDistrict';
// import fetchdashboardGetRegion from '@/shared/fetch-apis/dashboardGetRegion';
// import fetchdashboardGetRvShop from '@/shared/fetch-apis/dashboardGetRvShop';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';

const FilterRegionDistrictShopSubmit = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [srmId, setSrmId] = useState([]);
    const [districtId, setDistrictId] = useState([]);
    const [shopNo, setShopNo] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    // const [initialLoad, setInitialLoad] = useState(true);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (
            initialLoad &&
            selectedDistrict !== null &&
            selectedShopNo !== null &&
            selectedRegion !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedShopNo, selectedDistrict, selectedRegion]);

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

    useEffect(() => {
        if (selectedDistrict) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    // const data = await fetchdashboardGetRvShop(selectedDistrict);
                    // setShopNo(data.data[0] || []);
                    // if (data.data[0].length === 0) {
                    //     setError("No shops found for the selected district.");
                    // }
                    const params = {
                        p_districtId: Number(selectedDistrict)
                    };

                    const data = await fetchDynamicData(11, params);
                    console.log("shop dropdown", [
                        { shopId: 0, shopNo: "All Shops" },
                        ...data.data.map((shop) => ({
                            shopId: Number(shop.shopNo),
                            shopNo: shop.shopNo
                        }))
                    ]);
                    if (data.data) {
                        // setShopNo(data.data);
                        setShopNo(
                            data.data && data.data.length > 0 ?
                                [
                                    { shopId: "0", shopNo: "All Shops" },
                                    ...data.data.map((shop) => ({
                                        shopId: shop.shopNo,
                                        shopNo: shop.shopNo
                                    }))
                                ]
                                : []
                        );
                    } else if (data.response && data.status === false) {
                        console.error("shop dropdown error:", data?.response?.data);
                    } else {
                        console.error("shop dropdown error:", data.message);
                    }
                } catch (error) {
                    setError("Failed to fetch shops.");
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
        setSelectedRegion(values.value);
        setSelectedDistrict(0);
        setSelectedShopNo(0);
    };

    const handleDistrictSelection = (values) => {
        setShopNo([]);
        setSelectedDistrict(values.value);
        setSelectedShopNo(0);
        if (values.value === 0) {
            setSelectedDistrict(0);
            setSelectedShopNo(0);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: 0,
                selectedShopNo: 0,
            });
        } else {
            setSelectedDistrict(values.value);
            setSelectedShopNo(0);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: values.value,
                selectedShopNo: 0,
            });
        }
    };

    const handleShopSelection = (values) => {
        if (values.value === 0) {
            setSelectedShopNo(0);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: selectedDistrict,
                selectedShopNo: 0,
            });
        } else {
            setSelectedShopNo(values.value);
            onFilterChange({
                selectedRegion: selectedRegion,
                selectedDistrict: selectedDistrict,
                selectedShopNo: values.value,
            });
        }
    };
    // useEffect(() => {
    //     handleSubmit();
    // }, [selectedRegion, selectedDistrict, selectedShopNo]);

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedShopNo: selectedShopNo,
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Display Loader */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Display Error Message */}
            {error && <div className="text-red-600">{error}</div>}
            {/* Region Dropdown */}
            {srmId.length > 0 && (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={srmId}
                    valueKey="regionId" // Key in data to be used as value
                    labelKey="regionName" // Key in data to be used as label
                    placeholder="--Select Region--"
                    onSelectionChange={handleRegionSelection}
                />
            )}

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

                    {/* Shop Number Dropdown */}
                    {selectedDistrict && shopNo.length > 0 ? (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={shopNo}
                            valueKey="shopId" // Key in data to be used as value
                            labelKey="shopNo" // Key in data to be used as label
                            placeholder="--Select Shop Number--"
                            onSelectionChange={handleShopSelection}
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

// FilterRegionDistrictShop.layout = "Contentlayout";

export default FilterRegionDistrictShopSubmit;
