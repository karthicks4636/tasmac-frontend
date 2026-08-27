import React, { useState, useEffect } from "react";
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import TextField from '@mui/material/TextField';
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import MultiColorButton from "@/component/multicolorButton";
import dayjs from 'dayjs';
import MonthDropdown from '@/shared/layout-components/dropdown/monthDropdown';
import CachedIcon from '@mui/icons-material/Cached';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import FilterRegionDistrictShopIndex from "./filter-region-district-shop-date-index";
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from "@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData";

const LocationDateFilter = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [startDate, setStartDate] = useState(() => new Date());
    const [endDate, setEndDate] = useState(() => new Date());
    const [initialLoad, setInitialLoad] = useState(true);
    const [isMonth, setIsMonth] = useState(false);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [selectedProduct, setSelectedProduct] = useState(0);
    const [productId, setProductId] = useState([]);
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);
    const [productError, setProductError] = useState("");
    const [submitButtonText, setSubmitButtonText] = useState("Submit");

    const generateMonthDates = () => {
        const currentYear = new Date().getFullYear();
        const monthDates = {};
        for (let month = 1; month <= 12; month++) {
            const startDate = new Date(currentYear, month - 1, 1);
            const endDate = new Date(currentYear, month, 0);
            monthDates[month] = {
                startDate: startDate.toISOString().split('T')[0],
                endDate: endDate.toISOString().split('T')[0],
            };
        }
        return monthDates;
    };
    const monthDates = generateMonthDates();

    useEffect(() => {
        const fetchData = async () => {
            setIsLoadingProducts(true);
            setProductError("");
            try {
                const params = { p_productId: Number(selectedProduct) };
                const data = await fetchDynamicData(131, params);
                if (data.data) setProductId(data.data);
                else console.error("product dropdown error:", data?.response?.data || data.message);
            } catch (error) {
                setProductError("Failed to fetch products.");
            } finally {
                setIsLoadingProducts(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        if (
            initialLoad &&
            selectedDistrict !== null &&
            selectedRegion !== null &&
            selectedShopNo !== null &&
            startDate !== null &&
            endDate !== null &&
            productId.length > 0
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDistrict, selectedRegion, selectedShopNo, startDate, endDate, productId]);

    const validateDates = (newStartDate, newEndDate) => {
        const today = new Date();
        const start = new Date(newStartDate);
        const end = new Date(newEndDate);
        if (start > end) {
            setErrorMessage("'From Date' cannot be greater than 'To Date'");
            setIsSubmitDisabled(true);
        } else if (start > today || end > today) {
            setErrorMessage("Dates cannot be in the future");
            setIsSubmitDisabled(true);
        } else {
            setErrorMessage("");
            setIsSubmitDisabled(false);
        }
    };

    const handleStartDateChange = (date) => {
        setStartDate(date);
        setSubmitButtonText("Submit");
        validateDates(date, endDate);
    };

    const handleEndDateChange = (date) => {
        setEndDate(date);
        setSubmitButtonText("Submit");
        validateDates(startDate, date);
    };

    const handleSubmit = () => {
        setSubmitButtonText("Refresh");
        const formatDate = (date) => {
            if (date.toString().includes('T')) {
                return new Date(date).toISOString().split("T")[0];
            }
            return date;
        };
        onFilterChange({
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
            selectedRegion,
            selectedDistrict,
            selectedShopNo,
            selectedProduct,
        });
    };

    const handleMonthChange = (values) => {
        if (values.monthId !== selectedMonth) {
            setSelectedMonth(values.monthId);
            setStartDate(monthDates[values.monthId].startDate);
            setEndDate(monthDates[values.monthId].endDate);
            onFilterChange({
                startDate: monthDates[values.monthId].startDate,
                endDate: monthDates[values.monthId].endDate,
                selectedProduct,
            });
        }
    };

    const handleLocationChange = (values) => {
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedRegion !== values.selectedRegion ||
            selectedShopNo !== values.selectedShopNo
        ) {
            setSubmitButtonText("Submit");
            setSelectedRegion(values.selectedRegion);
            setSelectedDistrict(values.selectedDistrict);
            setSelectedShopNo(values.selectedShopNo);
        }
    };

    const handleProductSelection = (values) => {
        setSelectedProduct(values.value);
        setSubmitButtonText("Submit");
    };

    return (
        <LocalizationProvider dateAdapter={AdapterDayjs}>
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-2" style={{ flexWrap: "wrap" }}>
                    {!isMonth ? (
                        <div className="flex flex-wrap items-center justify-between w-full gap-2">
                            <div className="flex flex-wrap justify-start items-center gap-2 flex-1">
                                {/* From Date */}
                                <div className="flex items-center">
                                    <div className="p-2 w-50 flex justify-end"
                                        style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}>
                                        <h5 className="font-bold select-none">From Date:</h5>
                                    </div>
                                    <div className="flex-1 min-w-40">
                                        <DatePicker
                                            label="DD/MM/YYYY"
                                            value={startDate ? dayjs(startDate) : null}
                                            onChange={handleStartDateChange}
                                            format="DD/MM/YYYY"
                                            shouldDisableDate={(date) => endDate && dayjs(date).isAfter(dayjs(endDate))}
                                            slotProps={{ textField: { fullWidth: true } }}
                                        />
                                    </div>
                                </div>

                                {/* To Date */}
                                <div className="flex items-center">
                                    <div className="p-2 w-50 flex justify-end"
                                        style={{ borderBottom: '1px solid', borderTop: '1px solid', borderLeft: '1px solid', borderRadius: '6px 0 0 6px', borderColor: '#cbd5e1' }}>
                                        <h5 className="font-bold select-none">To Date:</h5>
                                    </div>
                                    <div className="flex-1 min-w-40">
                                        <DatePicker
                                            label="DD/MM/YYYY"
                                            value={endDate ? dayjs(endDate) : null}
                                            onChange={handleEndDateChange}
                                            format="DD/MM/YYYY"
                                            shouldDisableDate={(date) => {
                                                const today = dayjs();
                                                const start = dayjs(startDate);
                                                return dayjs(date).isBefore(start, 'day') || dayjs(date).isAfter(today);
                                            }}
                                            slotProps={{ textField: { fullWidth: true } }}
                                        />
                                    </div>
                                </div>

                                {/* Product Dropdown & Buttons */}
                                <div className="flex items-center gap-2">
                                    {productId.length > 0 && (
                                        <GenericDropdown
                                            classProp="min-w-40"
                                            data={productId}
                                            valueKey="productId"
                                            labelKey="productName"
                                            placeholder="--All Product--"
                                            onSelectionChange={handleProductSelection}
                                        />
                                    )}
                                    <MultiColorButton
                                        id="buttonSubmit"
                                        label={submitButtonText}
                                        buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                        onClick={handleSubmit}
                                        disabled={isSubmitDisabled}
                                        loading={loading}
                                        icon={submitButtonText === "Refresh" ? <RefreshRoundedIcon /> : <AdsClickRoundedIcon />}
                                    />
                                    {loading && (
                                        <MultiColorButton
                                            id="CancelSubmit"
                                            label="Cancel"
                                            buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                            onClick={handleCancelFetch}
                                            disabled={!loading}
                                            icon={<CancelIcon />}
                                        />
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex z-40">
                            <div className="p-2 flex justify-end">
                                <h5 className="font-bold">Select Month:</h5>
                            </div>
                            <MonthDropdown
                                onStateChange={handleMonthChange}
                                isRequired={false}
                            />
                            {productId.length > 0 && (
                                <GenericDropdown
                                    classProp="min-w-40"
                                    data={productId}
                                    valueKey="productId"
                                    labelKey="productName"
                                    placeholder="--All Product--"
                                    onSelectionChange={handleProductSelection}
                                />
                            )}
                        </div>
                    )}
                </div>

                {errorMessage && <Alert severity="error">{errorMessage}</Alert>}
                {productError && <Alert severity="error">{productError}</Alert>}
            </div>

            <FilterRegionDistrictShopIndex onFilterChange={handleLocationChange} />
        </LocalizationProvider>
    );
};

export default LocationDateFilter;
