import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterRegionDistrictShopSubmitDm = ({ onFilterChange, loading, dmId, dmName, handleCancelFetch }) => {
    // const [selectedDistrict, setSelectedDistrict] = useState(0);
    // const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    // const [srmId, setSrmId] = useState([]);
    // const [districtId, setDistrictId] = useState([]);
    const [shopNo, setShopNo] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

    useEffect(() => {
        if (
            initialLoad &&
            dmId !== null &&
            selectedShopNo !== null
            // srmId !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedShopNo, dmId]);

    useEffect(() => {
        if (dmId) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    const params = {
                        p_districtId: Number(dmId)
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
                                    { shopId: 0, shopNo: "All Shops" },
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
    }, [dmId]);

    const handleRegionSelection = (values) => {
        setDistrictId([]);
        setSelectedRegion(values.value);
        setSelectedDistrict(0);
        setSelectedShopNo(0);
        setSubmitButtonText("Submit");
    };

    const handleDistrictSelection = (values) => {
        setShopNo([]);
        setSelectedDistrict(values.value);
        setSelectedShopNo(0);
        setSubmitButtonText("Submit");
    };

    const handleShopSelection = (values) => {
        setSelectedShopNo(values.value);
        setSubmitButtonText("Submit");
    };

    const handleSubmit = () => {
        setSubmitButtonText("Refresh");
        onFilterChange({
            selectedRegion: 0,
            selectedDistrict: dmId,
            selectedShopNo: selectedShopNo,
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Display Loader */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Display Error Message */}
            {error && <div className="text-red-600">{error}</div>}

            <span className="p-2 rounded-md border-2 border-gray-300 font-semibold text-gray-700"> District Name:
                <span className="text-blue-600"> {dmName}</span>
            </span>

            {/* Shop Number Dropdown */}
            {dmId && shopNo.length > 0 ? (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={shopNo}
                    valueKey="shopId" // Key in data to be used as value
                    labelKey="shopNo" // Key in data to be used as label
                    placeholder="--Select Shop Number--"
                    onSelectionChange={handleShopSelection}
                />
            ) : null}

            <div className="flex flex-wrap gap-2">
                <MultiColorButton
                    id="buttonSubmit"
                    label={submitButtonText}
                    buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                    onClick={handleSubmit}
                    // disabled={isSubmitDisabled}
                    loading={loading}
                    icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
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
        </div>
    );
};

export default FilterRegionDistrictShopSubmitDm;
