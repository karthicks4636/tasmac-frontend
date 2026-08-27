// pages/dashboard/sales/reports/sales-report-1.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import ExactSearch from '@/component/searchFunctions/exactSearch';
import MultiColorButton from "@/component/multicolorButton";
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import fetchSalesDataMonth from '@/shared/data/chartData/fetchSalesData-month';
import SalesDashboardFilter from '@/shared/filters/salesDashboardFilter';
import { useRouter } from 'next/router';
// import ChartComponent from "@/shared/testing/commonChartZoomComponent";
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorModal from '@/component/modals/errorModal';
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import StaticDropdownFilter from '@/component/staticDropdown/staticDropdown';
import DotSpinLoader from '@/shared/layout-components/loader/dotSpinner';

const ReportPage = () => {
    // const router = useRouter();
    // const reportId = router.query.id;
    // console.log("report ID:",reportId);

    const parentElementRef = useRef(null);
    const [allData, setAllData] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [selectedTaluka, setSelectedTaluka] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState({ regionId: 0, regionName: '' });
    const [error, setError] = useState(null); // State to manage the error message

    const [positiveShops, setPositiveShops] = useState([]);
    const [negativeShops, setNegativeShops] = useState([]);
    const [tempShops, setTempShops] = useState([]);

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchSalesDataMonth("dashboardReportArchive_1", selectedTaluka, selectedDistrict, selectedRegion, selectedMonth);
                // console.log("report data:", data.data[0][0].reportHeaders);
                setAllData(data.data[1]);
                setPositiveShops(data.data[1].filter(shop => shop.Growth_2024_2023 > 0));
                setNegativeShops(data.data[1].filter(shop => shop.Growth_2024_2023 <= 0));
                setTempShops(data.data[1]);
                setColumns(data.data[0][0].reportHeaders);
                setChartData(data);
                setTempData(data);
                setPageTitle(data.data[4][0].title[0].chartTitle);
                setChartType(data.data[4][0].title[0].chartType);
                // console.log("chartdata", data.chartData);
            }
            catch (error) {
                console.log(error);
                setError(`An error occurred while connecting to the server. \nPlease check your internet connection or contact your administrator and try again later.`);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (selectedMonth) {
            fetchData();
        }
    }, [refreshKey, selectedTaluka, selectedDistrict, selectedRegion, selectedMonth]);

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

    const handleFilterChange = async (values) => {
        // Check if the values have changed
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedMonth !== values.selectedMonth ||
            selectedRegion !== values.selectedRegion ||
            selectedTaluka !== values.selectedTaluka
        ) {
            setSelectedDistrict(values.selectedDistrict);
            setSelectedMonth(values.selectedMonth);
            setSelectedRegion(values.selectedRegion);
            setSelectedTaluka(values.selectedTaluka);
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

    const handleWidgetClick = (data) => {
        setAllData(data);
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Sales Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <SalesDashboardFilter onFilterChange={handleFilterChange} />
            <div className='box border-none drop-shadow-lg'>
                <div
                    className="box-header flex items-center justify-between"
                >
                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                        {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    </h5>
                    <div className='flex flex-wrap items-center justify-start gap-y-2 gap-x-3'>
                        <div
                            className={`bg-lime-500 hover:bg-lime-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-2 select-none active:scale-90 duration-200 ${isLoading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!isLoading ? () => handleWidgetClick(positiveShops) : null}
                        >
                            <h4 className='flex items-center'>Positive Shops: &nbsp;{isLoading ? <DotSpinLoader /> : positiveShops ? positiveShops.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-red-500 hover:bg-red-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-2 select-none active:scale-90 duration-200 ${isLoading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!isLoading ? () => handleWidgetClick(negativeShops) : null}
                        >
                            <h4 className='flex items-center'>Negative Shops: &nbsp;{isLoading ? <DotSpinLoader /> : negativeShops ? negativeShops.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-blue-500 hover:bg-blue-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-2 select-none active:scale-90 duration-200 ${isLoading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!isLoading ? () => handleWidgetClick(tempShops) : null}
                        >
                            <h4 className='flex items-center'>All Shops: &nbsp;{isLoading ? <DotSpinLoader /> : tempShops ? tempShops.length : 'No data found'}</h4>
                        </div>
                    </div>
                </div>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : allData.length > 0 ? (
                    <MuiDataGrid
                        columns={columns}
                        rows={allData}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                        onSearch={chartData?.data && chartData?.data[3]}
                    />
                ) : (
                    <div className="box-body">No data found</div>
                )}
            </div>
            <div
                className={`box `}
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div
                    className="box-header flex items-center justify-between w-full"
                // style={{ display: "flex", justifyContent: "space-between" }}
                >
                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                        {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    </h5>
                    <div className="flex justify-end ml-auto gap-4 w-1/2">
                        <StaticDropdownFilter
                            data={chartData?.data}
                            onMenuSelect={handleFilterSearch}
                        />
                        <MultiColorButton
                            disabled={!isLoading && chartData?.data && chartData?.data[3].length ? false : true}
                            id="exportImage"
                            label="Export Image"
                            buttonColor="bg-blue-600 hover:bg-blue-500 w-auto min-h-9"
                            onClick={() => handleDivToImage(pageTitle, parentElementRef)}
                        />
                        <KeywordSearchBox
                            type="text"
                            id="keywordsearch"
                            name="keywordsearch"
                            className='w-1/3 h-9'
                            placeholder="Keyword Search"
                            value={searchQuery}
                            onChange={handleChartSearch}
                        />
                    </div>
                </div>
                <div ref={parentElementRef} className={`box-body ${styles.zoomSpecific}`}>
                    {isLoading ? <Loader /> : chartData?.data && chartData?.data[3].length ? (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />) : "No data found"}
                </div>
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
