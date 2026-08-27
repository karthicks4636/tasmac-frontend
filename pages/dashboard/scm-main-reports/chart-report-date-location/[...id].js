// pages\dashboard\scm-main-reports\chart-report-date-location\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import ExactSearch from '@/component/searchFunctions/exactSearch';
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { useRouter } from 'next/router';
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import StaticDropdownFilter from '@/component/staticDropdown/staticDropdown';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import LocationDateFilter from '@/shared/filters/filter-region-district-shop-date/location-dateFilter';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    // console.log("report ID:",reportId);
    const parentElementRef = useRef(null);
    const [allData, setAllData] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            if (reportId) {
                try {
                    // const data = await DashboardGetAvailableReports(reportId[0]);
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
                    console.error(error);
                }
            }
        };
        fetchData();
    }, [reportId]);

    useEffect(() => {
        // checkAndHandleSession();
        if (!firstEffectSuccess) return;

        const fetchData = async () => {
            setIsLoading(true);
            setAllData([]);
            setColumns([]);
            setChartData(null);
            setPageTitle("");
            setChartType("");
            setError("");
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;

                const params = {
                    p_reportId: Number(reportId[0]),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                    p_startDate: startDate,
                    p_endDate: endDate,
                };
                console.log(`params for API 183:`, params);
                const data = await fetchDynamicData(183, params, { signal });
                console.log(`fetch data for API 183 report ${reportId[0]}:`, data);
                if (data.data) {
                    setAllData(data.data[1]);
                    setColumns(JSON.parse(data.data[0][0].reportHeaders));
                    setChartData(data);
                    setTempData(data);
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setPageTitle2(JSON.parse(data.data[4][0].title)[0].chartTitle2);
                    setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error(error);
                setError("Failed to fetch data:", error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (reportId && reportId[0] &&
            startDate !== null && startDate !== undefined &&
            endDate !== null && endDate !== undefined &&
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined
        ) {
            fetchData();
        }

        return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    }, [refreshKey, reportId, firstEffectSuccess, selectedRegion, selectedDistrict, selectedShopNo, startDate, endDate]);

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

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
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

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading(false); // Reset loading state
        }
        handleRefresh();
    };

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);
        if (
            (value.selectedDistrict !== undefined && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion !== undefined && value.selectedRegion !== selectedRegion) ||
            (value.selectedShopNo !== undefined && value.selectedShopNo !== selectedShopNo) ||
            (value.startDate !== undefined && value.startDate !== startDate) ||
            (value.endDate !== undefined && value.endDate !== endDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedShopNo(value.selectedShopNo);
            setStartDate(value.startDate);
            setEndDate(value.endDate);
            setFilterReset(prevKey => prevKey + 1);
        } else {
            handleRefresh();
            setFilterReset(prevKey => prevKey + 1);
        }
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />

            <LocationDateFilter
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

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
                        <div className='flex gap-2 items-center'>
                            {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                            {!isLoading && pageTitle2 ?
                                (<div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    {pageTitle2}
                                </div>)
                                : ""}
                        </div>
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
                    {error ? <ErrorMessageBox errorMessage={error} />
                        : (<>
                            <div className='font-bold text-sm text-gray-500 text-center mb-2'>
                                {pageTitle ? pageTitle : ""}
                            </div>
                            <div>
                                {isLoading ? <Loader /> : chartData?.data && chartData?.data[3].length ? (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />) : "No data found"}
                            </div>
                        </>)}
                </div>
            </div>
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : allData.length > 0 ? (
                        <MuiDataGrid
                            columns={columns}
                            rows={allData}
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
