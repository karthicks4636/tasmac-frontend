// pages/dashboard/sales/dashboard/charts-reports-supplier-date/[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import ExactSearch from '@/component/searchFunctions/exactSearch';
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorModal from '@/component/modals/errorModal';
// import DateFilter from '@/shared/filters/dateFilter';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
//import fetchDashboardFilteredDatatnt from '@/shared/fetch-apis/fetchDashboardFilteredData-tnt';
//import fetchdashboardGetSupplier from '@/shared/fetch-apis/dashboardGetSupplier';
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import StaticDropdownFilter from '@/component/staticDropdown/staticDropdown';
import DateFilter from '@/shared/filters/dateFilter';
import { getErrorMessage } from '@/component/error-handling/error-handler';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [error1, setError1] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [supplierList, setSupplierList] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(0);
    const [supplierId, setSupplierId] = useState(null);
    const [supplierName, setSupplierName] = useState("");
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            if (reportId) {
                try {
                    const params = {
                        p_reportId: reportId[0]
                    };
                    const data = await fetchDynamicData(7, params);
                    if (data?.data?.length <= 0 && data.status === true) {
                        setError("Page Not Found");
                    } else if (data.response && data.status === false) {
                        console.error("Application error:", data?.response?.data);
                        setError(data?.response?.data);
                    } else if (data?.message && data.status === false) {
                        console.error("Server error:", data.message);
                        setError(data.message);
                    } else {
                        setFirstEffectSuccess(true); // Mark success
                    }
                }
                catch (error) {
                    console.error("Error fetching available reports:", error);
                }
            }
        };
        fetchData();
    }, [reportId]);

    useEffect(() => {
        let intervalId;

        const fetchData = async () => {
            // try {
            const id = localStorage.getItem("loginSupplierId");
            const name = localStorage.getItem("loginSupplierName");
            // Update state with fetched values
            setSupplierId(id);
            setSupplierName(name);
            // Validate supplierId
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }
            // } catch (error) {
            //     setError("Failed to fetch Supplier details.");
            //     console.error("Error fetching supplier data:", error);
            //     // Clear interval on error to avoid unnecessary retries
            //     if (intervalId) clearInterval(intervalId);
            // }
        };
        // Fetch data immediately and start checking at intervals
        fetchData();
        intervalId = setInterval(fetchData, 1000); // Check every 1 second
        // Cleanup interval when the component unmounts
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            // setIsLoading(true);
            setError1("");
            try {
                const data = await fetchDynamicData(12);
                console.log("supplier list:", data);
                // setSupplierList(data.data || []);
                if (data.data[0]) {
                    setSupplierList(data.data || []);
                    setError1("No Suppliers found.");
                    console.log(error1);
                } else if (data.response) {
                    console.error(`  ${reportId} Application error:`, data?.response?.data);
                    setError1(data?.response?.data);
                    console.log(error1);
                } else {
                    console.error(`${reportId} Server error:`, data.message);
                    setError1(data.message);
                    console.log(error1);
                }
            } catch (error) {
                setError1("Failed to fetch Suppliers.");
                console.log(error1);
                console.log(error);
            }
            // finally {
            //     setIsLoading(false);
            // }
        };
        if (supplierId === "0" || supplierId === 0) {
            fetchData();
        }
    }, [supplierId]);

    useEffect(() => {
        if (!firstEffectSuccess) return;
        const fetchData = async () => {
            // Exit if startDate or endDate is unavailable
            if (!startDate || !endDate) {
                console.log("Missing startDate or endDate. Exiting fetchData.");
                return;
            }
            setIsLoading(true);
            setError(null);

            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                const selectedParam = supplierId > 0
                    ? {
                        p_reportId: Number(reportId),
                        p_supplierId: Number(supplierId),
                        p_startDate: (startDate),
                        p_endDate: (endDate),
                    }
                    :
                    {
                        p_reportId: Number(reportId),
                        p_supplierId: Number(selectedSupplier),
                        p_startDate: (startDate),
                        p_endDate: (endDate),
                    };

                console.log("Selected Param (before API call):", selectedParam);
                const data = await fetchDynamicData(105, selectedParam, { signal });
                console.log(`chartdata ${reportId} :`, data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setChartData(data);
                    setTempData(data);
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                    setIsClient(true);
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (reportId && reportId[0] && startDate && endDate && supplierId >= 0) {
            fetchData();
        }
    }, [refreshKey, reportId, selectedSupplier, startDate, endDate, supplierId, firstEffectSuccess]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleChartSearch = (event) => {
        setSearchQuery(event.target.value);
        if (tempData && tempData.data[3]) {
            const searchData = tempData.data[3];
            const filteredData = SearchData(searchData, event.target.value);
            // Create a copy of chartData
            const updatedChartData = { ...chartData, data: [...chartData.data] };
            updatedChartData.data[3] = filteredData;
            setChartData(updatedChartData);
        } else {
            console.error("jsonStorage or required data does not exist.");
        }
    };

    const handleFilterSearch = (values) => {
        if (tempData && tempData.data[3]) {
            let searchData = tempData.data[3];
            let combinedResults = [];

            if (values.filterSelection && values.filterSelection.length > 0 && values.filterSelection[0].value !== "") {
                // Apply filtering for each value in filterSelection and combine results
                values.filterSelection.forEach(filter => {
                    const filteredData = ExactSearch(searchData, filter.value);
                    combinedResults = [...combinedResults, ...filteredData];
                });
                combinedResults = [...new Set(combinedResults)]; // Remove duplicates from combinedResults if necessary
            } else {
                combinedResults = searchData; // If no filters, use the original data
            }
            const updatedChartData = { ...chartData, data: [...chartData.data] }; // Create a copy of chartData
            updatedChartData.data[3] = combinedResults;
            setChartData(updatedChartData);
        } else {
            console.error("jsonStorage or required data does not exist.");
        }
    };

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate || endDate !== value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
            setFilterReset(prevKey => prevKey + 1);
        }
    };

    const handleSupplierSelection = async (values) => {
        // Check if the values have changed
        if (selectedSupplier !== values.value) {
            setSelectedSupplier(values.value);
            setFilterReset(prevKey => prevKey + 1);
        }
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading(false); // Reset loading state
        }
        setRefreshKey(prevKey => prevKey + 1); // Keep the refreshKey unchanged
    };

    return (
        <div className='relative pb-8'>

            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            </div>
            <DateFilter onFilterChange={handleFilterChange} loading={isLoading} handleCancelFetch={handleCancelFetch} />
            {
                supplierId > 0 ? (
                    <div className="box box-body flex-row justify-between z-10 border-none drop-shadow-lg select-none">
                        <span className="font-semibold text-gray-700">
                            Supplier Name: <span className="text-blue-600">{supplierName}</span>
                        </span>
                    </div>
                ) : (
                    supplierList.length > 0 && (
                        <div className="box box-body flex-row justify-between z-10 border-none drop-shadow-lg select-none">
                            <GenericDropdown
                                classProp="min-w-40"
                                data={supplierList}
                                valueKey="supplierId" // Key in data to be used as value
                                labelKey="supplierName" // Key in data to be used as label
                                placeholder="--Select Supplier--"
                                onSelectionChange={handleSupplierSelection}
                            />
                        </div>
                    )
                )
            }
            <div
                className={`box`}
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div
                    className="box-header flex flex-wrap items-center justify-between w-full gap-y-2"
                >
                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                        {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    </h5>
                    <div className="flex flex-wrap justify-end ml-auto gap-4 w-auto">
                        <StaticDropdownFilter
                            id={filterReset}
                            data={chartData?.data}
                            onMenuSelect={handleFilterSearch}
                        />
                        <MultiColorButton
                            disabled={!isLoading && chartData?.data && chartData?.data[3].length ? false : true}
                            id="exportImage"
                            label="Export Image"
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={() => handleDivToImage(pageTitle, parentElementRef)}
                        />
                        <KeywordSearchBox
                            type="text"
                            id="keywordsearch"
                            name="keywordsearch"
                            className='min-w-40 w-1/3 h-9'
                            placeholder="Keyword Search"
                            value={searchQuery}
                            onChange={handleChartSearch}
                        />
                    </div>
                </div>
                <div ref={parentElementRef} className={`box-body ${styles.zoomSpecific}`}>
                    <div className='font-bold text-sm text-gray-500 text-center mb-2'>
                        {pageTitle ? pageTitle : ""}
                    </div>
                    <div>
                        {isLoading ? <Loader /> : error ? (
                            <ErrorMessageBox errorMessage={error} />
                        ) : chartData?.data && chartData?.data[3].length ? (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />) : "No data found"}
                    </div>
                </div>
            </div>
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? (
                    <ErrorMessageBox errorMessage={error} />
                ) : allData1.length > 0 ? (
                    <MuiDataGrid
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                    // onSearch={chartData?.data && chartData?.data[3]}
                    />
                ) : (
                    <div className="box-body">No data found</div>
                )}
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
