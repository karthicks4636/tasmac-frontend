import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs, { Dayjs } from 'dayjs';
import Alert from '@mui/material/Alert';
import { DatePicker, DateTimePicker } from "@mui/x-date-pickers";
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterProductStartDateSubmit = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [productId, setProductId] = useState([]);
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [shopNo, setShopNo] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    // const [initialLoad, setInitialLoad] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);
    const [startDate, setStartDate] = useState(() => {
        const date = new Date(new Date().setMonth(new Date().getMonth()));
        return isNaN(date.getTime()) ? new Date() : date;
    });
    const [srmId, setSrmId] = useState(null);
    const [srmId1, setSrmId1] = useState([]);
    const [srmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [districtId, setDistrictId] = useState([]);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");
    const [showSelectionMessage, setShowSelectionMessage] = useState(false);

    useEffect(() => {
        if (
            initialLoad &&
            startDate !== null &&
            selectedProduct !== null &&
            selectedShopNo !== null &&
            selectedDistrict !== null &&
            selectedRegion !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedShopNo, selectedDistrict, selectedRegion, selectedProduct, startDate]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");

            try {
                const params = {
                    p_productId: Number(selectedProduct)
                };

                const data = await fetchDynamicData(131, params);
                console.log("Product dropdown", data);
                if (data.data) {
                    setProductId(data.data);
                } else if (data.response && data.status === false) {
                    console.error("product dropdown error:", data?.response?.data);
                } else {
                    console.error("product dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch products.");
                console.log(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {
            const id = localStorage.getItem('srmId');
            setSrmId(Number(id));
            const name = localStorage.getItem("srmName");
            setSrmName(name);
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
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const data = await fetchDynamicData(9);

                console.log("region dropdown", data);
                if (data.data) {
                    setSrmId1(data.data);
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

        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const params = srmId > 0 ?
                    { p_regionId: Number(srmId) } :
                    { p_regionId: Number(selectedRegion) };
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
        if (selectedRegion || srmId) {
            fetchData();
        }
    }, [selectedRegion, srmId]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const params =
                    dmId > 0 ?
                        { p_districtId: Number(dmId) } :
                        { p_districtId: Number((selectedDistrict)) };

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
        if (selectedDistrict || dmId) {
            fetchData();
        }
    }, [selectedDistrict, dmId]);

    const handleRegionSelection = (values) => {
        setDistrictId([]);
        // setSelectedRegion(values.value);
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
        setShowSelectionMessage(false);
        setSubmitButtonText("Submit");
    };

    const handleSubmit = () => {

        const formatDate = (date) => {
            // Check if the date includes a 'T' indicating it's a date-time timestamp
            if (date.toString().includes('T')) {
                return new Date(date).toISOString().split("T")[0];
            }
            // If it's already in 'yyyy-mm-dd' format, return it as is
            return date;
        };
        if (selectedRegion === 0 || selectedDistrict === 0 || selectedShopNo === 0) {
            setShowSelectionMessage(true);
            //return; // Prevent submission if not all fields are selected
        } else {
            setShowSelectionMessage(false);
        }

        // setShowSelectionMessage(false);
        setSubmitButtonText("Refresh");
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedShopNo: selectedShopNo,
            selectedProduct: selectedProduct,
            startDate: formatDate(startDate),
        });
    };

    const handleProductSelection = (values) => {
        setSelectedProduct(values.value);
        setSubmitButtonText("Submit");
    };

    const handleStartDateChange = (date) => {
        setErrorMessage("");
        setIsSubmitDisabled(false);
        setStartDate(date);
        setSubmitButtonText("Submit");
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-4" style={{ border: "none", flexWrap: "wrap" }}>

                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex  flex-wrap item-center">
                            <div className="p-2 w-50 flex justify-end"
                                    style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                                >
                                    <h5 className="font-bold select-none">Date:</h5>
                                </div>
                            <div className="flex-1 min-w-50 mr-2 ">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    renderInput={(params) => <TextField {...params} fullWidth />}
                                    format="DD/MM/YYYY"
                                // slotProps={{
                                //     textField: {
                                //         helperText: 'DD/MM/YYYY',
                                //     },
                                // }}
                                // shouldDisableDate={(date) =>
                                //    endDate && dayjs(date).isAfter(dayjs(endDate))
                                //}
                                />
                            </div>
                            {isLoading && <div className="text-center">Loading...</div>}

                            {/* Display Error Message */}
                            {error && <div className="text-red-600">{error}</div>}
                            {/* Region Dropdown */}
                            {productId.length > 0 && (
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={productId}
                                    valueKey="productId" // Key in data to be used as value
                                    labelKey="productName" // Key in data to be used as label
                                    placeholder="--Select Product--"
                                    onSelectionChange={handleProductSelection}
                                />
                            )}

                        </div>

                        <div className="flex flex-wrap gap-2 mx-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label={submitButtonText}
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                // disabled={isSubmitDisabled}
                                icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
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

                    </div>
                </div>
                {errorMessage && (
                    <div className="select-none">
                        <Alert severity="error">{errorMessage}</Alert>
                    </div>
                )}
            </div>

            {srmId === 0 && dmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {/* Display Loader */}
                    {isLoading && <div className="text-center">Loading...</div>}

                    {/* Display Error Message */}
                    {error && <div className="text-red-600">{error}</div>}

                    {/* Region Dropdown */}
                    {srmId1.length > 0 && (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={srmId1}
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

                    {/* No Data Found Message */}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}
                 
                </div>
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {/* Display Loader */}
                    {isLoading && <div className="text-center">Loading...</div>}

                    {/* Display Error Message */}
                    {error && <div className="text-red-600">{error}</div>}

                    {/* Div for Region Name */}
                    <span className="font-semibold text-gray-700"> Region Name:
                        <span className="text-blue-600"> {srmName}</span>
                    </span>

                    {/* District Dropdown */}
                    {districtId.length > 0 && srmId !== 0 && (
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

                    {/* No Data Found Message */}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}

                    {/* Display selection message in a new row */}
                    {showSelectionMessage && (selectedDistrict === 0 || selectedShopNo === 0) && (
                        <div className="text-red-600 mb-2 w-full">
                            <Alert severity="error">{"Please Select Filter To View Report!"}</Alert>
                        </div>
                    )}
                </div>
            ) : null}

            {dmId > 0 && srmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {/* Display Loader */}
                    {isLoading && <div className="text-center">Loading...</div>}

                    {/* Display Error Message */}
                    {error && <div className="text-red-600">{error}</div>}

                    {/* District Name */}
                    <span className="font-semibold text-gray-700"> District Name:
                        <span className="text-blue-600"> {districtName}</span>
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

                    {/* No Data Found Message */}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}

                    {/* Display selection message in a new row */}
                    {showSelectionMessage && (selectedShopNo === 0) && (
                        <div className="text-red-600 mb-2 w-full">
                            <Alert severity="error">{"Please Select Filter To View Report!"}</Alert>
                        </div>
                    )}
                </div>
            ) : null}
        </LocalizationProvider >

    );
};

export default FilterProductStartDateSubmit;
