import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs';
import Alert from '@mui/material/Alert';
import { DatePicker } from "@mui/x-date-pickers";
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const FilterProductStartDateSubmit = ({ onFilterChange, loading, handleCancelFetch }) => {
    const defaultStartDate = new Date();
    defaultStartDate.setDate(1); // First day of current month
    const defaultEndDate = new Date();
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedProduct, setSelectedProduct] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [productId, setProductId] = useState([]);
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [shopNo, setShopNo] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);
    const [startDate, setStartDate] = useState(defaultStartDate);
    const [endDate, setEndDate] = useState(defaultEndDate);
    const [srmId, setSrmId] = useState(null);
    const [srmId1, setSrmId1] = useState([]);
    const [srmName, setSrmName] = useState(null);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [districtId, setDistrictId] = useState([]);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");
    const [showSelectionMessage, setShowSelectionMessage] = useState(false);

    // Check if dates are in the future
    const checkIfDatesAreInFuture = (start, end) => {
        const today = dayjs().startOf('day');
        const isFuture = (date) => dayjs(date).isAfter(today);

        if (isFuture(start) || isFuture(end)) {
            setIsSubmitDisabled(true);
          //  setErrorMessage("Selected date cannot be in the future.");
            return true;
        }
        return false;
    };

    // Reset form to default values
    const resetForm = () => {
        setSelectedDistrict(0);
        setSelectedProduct(0);
        setSelectedShopNo(0);
        setSelectedRegion(0);
        setStartDate(defaultStartDate);
        setEndDate(defaultEndDate);
        setErrorMessage("");
        setIsSubmitDisabled(false);
        setSubmitButtonText("Submit");
    };

    // Handle form submission
    const handleSubmit = () => {
        const formatDate = (date) => {
            if (date.toString().includes('T')) {
                return new Date(date).toISOString().split("T")[0];
            }
            return date;
        };

        if (dayjs(endDate).isBefore(dayjs(startDate))) {
            setErrorMessage("End date cannot be before start date");
            setIsSubmitDisabled(true);
            return;
        }

        if (checkIfDatesAreInFuture(startDate, endDate)) {
            return;
        }

        if (selectedRegion === 0 || selectedDistrict === 0 || selectedShopNo === 0) {
            setShowSelectionMessage(true);
        } else {
            setShowSelectionMessage(false);
        }

        setSubmitButtonText("Refresh");
        onFilterChange({
            selectedRegion: selectedRegion,
            selectedDistrict: selectedDistrict,
            selectedShopNo: selectedShopNo,
            selectedProduct: selectedProduct,
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });
    };

    // Handle refresh action
    const handleRefresh = () => {
        handleSubmit(); // Resubmit with current values
    };

    // Initial load effect
    useEffect(() => {
        if (initialLoad) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [initialLoad]);

    // Fetch products
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");

            try {
                const params = {
                    p_productId: Number(selectedProduct)
                };

                const data = await fetchDynamicData(131, params);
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

    // SRM ID effect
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

    // DM ID effect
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

    // Region dropdown effect
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const data = await fetchDynamicData(9);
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

    // District dropdown effect
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const params = srmId > 0 ?
                    { p_regionId: Number(srmId) } :
                    { p_regionId: Number(selectedRegion) };
                const data = await fetchDynamicData(8, params);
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

    // Shop dropdown effect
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
                if (data.data) {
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

    // Selection handlers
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
        setShowSelectionMessage(false);
        setSubmitButtonText("Submit");
    };

    const handleProductSelection = (values) => {
        setSelectedProduct(values.value);
        setSubmitButtonText("Submit");
    };

    const handleStartDateChange = (date) => {
        const newStart = dayjs(date).toDate();
        const isValid = !checkIfDatesAreInFuture(newStart, endDate);
        
        if (isValid) {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
        
        setStartDate(newStart);
        setSubmitButtonText("Submit");
    };

    const handleEndDateChange = (date) => {
        const newEnd = dayjs(date).toDate();
        const isValid = !checkIfDatesAreInFuture(startDate, newEnd);
        
        if (isValid) {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
        
        setEndDate(newEnd);
        setSubmitButtonText("Submit");
    };

    // Enhanced cancel handler
    const handleCancel = () => {
        resetForm();
        if (handleCancelFetch) {
            handleCancelFetch();
        }
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-4" style={{ border: "none", flexWrap: "wrap" }}>
                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex flex-wrap item-center">
                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">From Date:</h5>
                            </div>
                            <div className="flex-1 min-w-50 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={startDate ? dayjs(startDate) : null}
                                    onChange={handleStartDateChange}
                                    format="DD/MM/YYYY"
                                    maxDate={dayjs()} // Disable future dates
                                    shouldDisableDate={(date) => {
                                        return endDate && dayjs(date).isAfter(dayjs(endDate));
                                    }}
                                />
                            </div>

                            <div className="p-2 w-50 flex justify-end"
                                style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}
                            >
                                <h5 className="font-bold select-none">To Date:</h5>
                            </div>
                            <div className="flex-1 min-w-50 mr-2">
                                <DatePicker
                                    label="DD/MM/YYYY"
                                    value={endDate ? dayjs(endDate) : null}
                                    onChange={handleEndDateChange}
                                    format="DD/MM/YYYY"
                                    maxDate={dayjs()} // Disable future dates
                                    shouldDisableDate={(date) => {
                                        return dayjs(date).isBefore(dayjs(startDate), 'day');
                                    }}
                                />
                            </div>

                            {isLoading && <div className="text-center">Loading...</div>}
                            {error && <div className="text-red-600">{error}</div>}
                            {productId.length > 0 && (
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={productId}
                                    valueKey="productId"
                                    labelKey="productName"
                                    placeholder="--All Product--"
                                    onSelectionChange={handleProductSelection}
                                />
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2 mx-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label={submitButtonText}
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={submitButtonText === "Refresh" ? handleRefresh : handleSubmit}
                                icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
                                loading={loading}
                                disabled={isSubmitDisabled}
                            />
                            {loading &&
                                <MultiColorButton
                                    id="CancelSubmit"
                                    label="Cancel"
                                    buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                    onClick={handleCancel}
                                    disabled={!loading}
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
                    {isLoading && <div className="text-center">Loading...</div>}
                    {error && <div className="text-red-600">{error}</div>}
                    {srmId1.length > 0 && (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={srmId1}
                            valueKey="regionId"
                            labelKey="regionName"
                            placeholder="--All Region--"
                            onSelectionChange={handleRegionSelection}
                        />
                    )}
                    {districtId.length > 0 && selectedRegion !== 0 && (
                        <>
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={districtId}
                                valueKey="districtId"
                                labelKey="districtName"
                                placeholder="--Select District--"
                                onSelectionChange={handleDistrictSelection}
                            />
                            {selectedDistrict && shopNo.length > 0 ? (
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={shopNo}
                                    valueKey="shopId"
                                    labelKey="shopNo"
                                    placeholder="--Select Shop Number--"
                                    onSelectionChange={handleShopSelection}
                                />
                            ) : null}
                        </>
                    )}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}
                </div>
            ) : null}

            {srmId > 0 && dmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {isLoading && <div className="text-center">Loading...</div>}
                    {error && <div className="text-red-600">{error}</div>}
                    <span className="font-semibold text-gray-700"> Region Name:
                        <span className="text-blue-600"> {srmName}</span>
                    </span>
                    {districtId.length > 0 && srmId !== 0 && (
                        <>
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={districtId}
                                valueKey="districtId"
                                labelKey="districtName"
                                placeholder="--Select District--"
                                onSelectionChange={handleDistrictSelection}
                            />
                            {selectedDistrict && shopNo.length > 0 ? (
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={shopNo}
                                    valueKey="shopId"
                                    labelKey="shopNo"
                                    placeholder="--Select Shop Number--"
                                    onSelectionChange={handleShopSelection}
                                />
                            ) : null}
                        </>
                    )}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}
                </div>
            ) : null}

            {dmId > 0 && srmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {isLoading && <div className="text-center">Loading...</div>}
                    {error && <div className="text-red-600">{error}</div>}
                    <span className="font-semibold text-gray-700"> District Name:
                        <span className="text-blue-600"> {districtName}</span>
                    </span>
                    {dmId && shopNo.length > 0 ? (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={shopNo}
                            valueKey="shopId"
                            labelKey="shopNo"
                            placeholder="--Select Shop Number--"
                            onSelectionChange={handleShopSelection}
                        />
                    ) : null}
                    {!isLoading && !error && srmId1.length === 0 && (
                        <div className="text-gray-600">No region data available.</div>
                    )}
                </div>
            ) : null}
        </LocalizationProvider>
    );
};

export default FilterProductStartDateSubmit;