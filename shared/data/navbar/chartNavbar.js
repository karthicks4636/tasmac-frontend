// chartNavbar.js
import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import TextField from "@mui/material/TextField";
import { useSelector } from 'react-redux';

const ChartNavbar = ({ onFilterChange }) => {
    const startDateRedux = useSelector(state => state.startDate);
    const endDateRedux = useSelector(state => state.endDate);
    const selectedCompanyRedux = useSelector(state => state.selectedCompany);
    const selectedProductRedux = useSelector(state => state.selectedProduct);
    const selectedLineRedux = useSelector(state => state.selectedLine);

    const [companyList, setCompanyList] = useState([]);
    const [productList, setProductList] = useState([]);
    const [lineList, setLineList] = useState([]);
    const [startDate, setStartDate] = useState(startDateRedux || new Date(new Date().setMonth(new Date().getMonth() - 1)));
    const [endDate, setEndDate] = useState(endDateRedux || new Date());
    const [selectedCompany, setSelectedCompany] = useState(selectedCompanyRedux || 0);
    const [selectedProduct, setSelectedProduct] = useState(selectedProductRedux || 0);
    const [selectedLine, setSelectedLine] = useState(selectedLineRedux || 0);

    useEffect(() => {
        setStartDate(startDateRedux || new Date("06/01/2023"));
        setEndDate(endDateRedux || new Date());
        setSelectedCompany(selectedCompanyRedux || 0);
        setSelectedProduct(selectedProductRedux || 0);
        setSelectedLine(selectedLineRedux || 0);
    }, [startDateRedux, endDateRedux, selectedCompanyRedux, selectedProductRedux, selectedLineRedux]);

    useEffect(() => {
        handleDataList();
    }, []);

    const fetchDropDown = async (tableName, columnName) => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                `${process.env.API_URL}/getUniqueValues`,
                {
                    tableName: `${tableName}`,
                    columnName: `${columnName}`
                },
                {
                    headers: {
                        "Content-Type": "application/x-www-form-urlencoded",
                        Authorization: `Bearer ${token}`,
                    },
                },

            );
            const dropDownData = response.data.data[0];
            return dropDownData;

        } catch (error) {
            console.error("Failed to fetch product names.", error);
        }
    };

    const handleDataList = async () => {
        try {
            const productDataList = await fetchDropDown(`${process.env.PRODUCT_TABLE}`, `${process.env.PRODUCT_COLUMN}`);
            setProductList(productDataList);
        } catch (error) {
            console.error("Error fetching product names.", error);
        }

        try {
            const companyDataList = await fetchDropDown(`${process.env.PLANT_TABLE}`, `${process.env.PLANT_COLUMN}`);
            setCompanyList(companyDataList);
        } catch (error) {
            console.error("Error fetching company names.", error);
        }

        try {
            const lineDataList = await fetchDropDown(`${process.env.LINE_TABLE}`, `${process.env.LINE_COLUMN}`);
            setLineList(lineDataList);
        } catch (error) {
            console.error("Error fetching line names.", error);
        }
    };

    const handleStartDateChange = (date) => {
        setStartDate(date);
    };

    const handleEndDateChange = (date) => {
        setEndDate(date);
    };

    const handleSubmit = () => {

        onFilterChange({
            selectedCompany: selectedCompany,
            selectedProduct: selectedProduct,
            selectedLine: selectedLine,
            startDate: startDate,
            endDate: endDate,
        });
    };

    const optionsProduct = productList ? productList.map((product) => ({
        value: product.idProductMaster,
        label: product.ProductName === 'All' ? 'All Products' : product.ProductName,
    })) : "";

    // Handle react-select change event
    const handleProductChange = (selectedOption) => {
        const selectedProduct = productList.find(product => product.idProductMaster === selectedOption.value);
        setSelectedProduct(selectedProduct);
    };

    const optionsPlant = companyList ? companyList.map((product) => ({
        value: product.idplant_master,
        label: product.CompanyName === 'All' ? 'All Plants' : product.CompanyName,
    })) : "";

    // Handle react-select change event
    const handlePlantChange = (selectedOption) => {
        const selectedCompany = companyList.find(product => product.idplant_master === selectedOption.value);
        setSelectedCompany(selectedCompany);
    };

    return (
        <div className="box gap-y-0" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
            <div className="box-header pb-0">
                <div className="grid grid-cols-4 gap-x-4 mb-0 items-center" style={{ border: "none" }}>
                    <div className="relative z-999">
                        <Select
                            className="react-select-container w-200 dark:text-white"
                            classNamePrefix="react-select"
                            id="plant-dropdown"
                            options={optionsPlant}
                            value={selectedCompany ? { value: selectedCompany.idplant_master, label: selectedCompany.CompanyName } : null}
                            onChange={handlePlantChange}
                            placeholder="--Select or Type--"
                        />
                    </div>
                    {/* </div> */}
                    {/* <div className="col-span-2"> */}
                    <div className="relative z-999">
                        <Select
                            className="react-select-container w-200 dark:text-white"
                            classNamePrefix="react-select"
                            id="product-dropdown"
                            options={optionsProduct}
                            value={selectedProduct ? { value: selectedProduct.idProductMaster, label: selectedProduct.ProductName } : null}
                            onChange={handleProductChange}
                            placeholder="--Select or Type--"
                        />
                    </div>
                    {/* </div> */}
                    {/* <div className="col-span-1"> */}
                    <div className="flex rounded-sm overflow-auto">
                        <div className="px-4 inline-flex items-center min-w-fit ltr:rounded-l-sm rtl:rounded-r-sm border ltr:border-r-0 rtl:border-l-0 border-gray-200 bg-gray-50 dark:bg-black/20 dark:border-white/10">
                            <span className="text-sm text-gray-500 dark:text-white/70">
                                <i className="ri ri-calendar-line"></i>
                            </span>
                        </div>
                        <DatePicker
                            className="ti-form-input ltr:rounded-l-none rtl:rounded-r-none focus:z-10"
                            showIcon
                            selected={startDate}
                            onChange={handleStartDateChange}
                            clearButtonTitle=""
                            dateFormat="dd/MM/yyyy"
                            style={{ width: "30%", marginLeft: "none", marginRight: "none" }}
                        />
                    </div>
                    {/* </div> */}
                    {/* <div className="col-span-1"> */}
                    <div className="flex rounded-sm overflow-auto">
                        <div className="px-4 inline-flex items-center min-w-fit ltr:rounded-l-sm rtl:rounded-r-sm border ltr:border-r-0 rtl:border-l-0 border-gray-200 bg-gray-50 dark:bg-black/20 dark:border-white/10">
                            <span className="text-sm text-gray-500 dark:text-white/70">
                                <i className="ri ri-calendar-line"></i>
                            </span>
                        </div>
                        <DatePicker
                            className="ti-form-input ltr:rounded-l-none rtl:rounded-r-none focus:z-10"
                            showIcon
                            selected={endDate}
                            onChange={handleEndDateChange}
                            isClearable={true}
                            dateFormat="dd/MM/yyyy"
                            style={{ width: "30%", marginLeft: "none", marginRight: "none" }}
                        />
                    </div>
                    {/* </div> */}
                </div>

                <div className="grid grid-cols-5 gap-x-4 mb-0 items-center justify-center" style={{ border: "none" }}>
                    <div className="relative z-999">
                        <Select
                            className="react-select-container w-200 dark:text-white"
                            classNamePrefix="react-select"
                            id="product-dropdown"
                            options={optionsProduct}
                            value={selectedProduct ? { value: selectedProduct.idProductMaster, label: selectedProduct.ProductName } : null}
                            onChange={handleProductChange}
                            placeholder="--Select or Type--"
                        />
                    </div>
                    <div className="relative z-999 mt-0">
                        <TextField
                            type="text"
                            id="Username"
                            name="Username"
                            label="Enter Value"
                            value={""}
                            onChange={"handleSearchChange"}
                            variant="outlined"
                            fullWidth
                            margin="normal"
                            size="small"
                            InputProps={{
                                className: "dark:bg-bgdark dark:border-white/10 dark:text-white/70 self-center",
                            }}
                            InputLabelProps={{
                                size: "small",
                            }}
                        />
                    </div>
                    <div className="relative z-999">
                        <Select
                            className="react-select-container w-200 dark:text-white"
                            classNamePrefix="react-select"
                            id="product-dropdown"
                            options={[
                                { value: '>=', label: 'greaterThanOrEqual(>=)' },
                                { value: '<=', label: 'lessThanOrEqual(<=)' },
                                { value: '==', label: 'equalTo(==)' },
                            ]}
                            value={selectedProduct ? { value: selectedProduct.idProductMaster, label: selectedProduct.ProductName } : null}
                            onChange={handleProductChange}
                            placeholder="--Select Condition--"
                        />
                    </div>
                    <div className="relative z-999 items-center">
                        <TextField
                            type="text"
                            id="Username"
                            name="Username"
                            label="Enter Value"
                            value={""}
                            onChange={"handleSearchChange"}
                            variant="outlined"
                            fullWidth
                            margin="normal"
                            size="small"
                            InputProps={{
                                className: "dark:bg-bgdark dark:border-white/10 dark:text-white/70",
                            }}
                            InputLabelProps={{
                                size: "small",
                            }}
                        />
                    </div>
                    <MuiButton id="buttonSubmit" label="Submit" onClick={handleSubmit} />
                </div>

            </div>
        </div>
    );
};

// ChartNavbar.layout = "Contentlayout";

export default ChartNavbar;