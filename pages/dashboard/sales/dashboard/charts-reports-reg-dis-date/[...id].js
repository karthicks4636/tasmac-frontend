// pages\dashboard\sales\dashboard\charts-reports-reg-dis-date\[...id].js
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
import DateFilter from '@/shared/filters/dateFilter';
import FilterRegionDistrictShop from '@/shared/filters/filter-region-district-shop';
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import StaticDropdownFilter from '@/component/staticDropdown/staticDropdown';
import fetchDashboardFilteredData from '@/shared/fetch-apis/fetchDashboardFilteredData';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchdashboardGetRvShop from '@/shared/fetch-apis/dashboardGetRvShop';
import fetchdashboardGetDistrict from '@/shared/fetch-apis/dashboardGetDistrict';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';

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
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [srmId, setSrmId] = useState(null);
    const [srmName, setSrmName] = useState("");
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [districtId, setDistrictId] = useState([]);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {

            const id = localStorage.getItem('srmId');
            setSrmId(Number(id));
            const name = localStorage.getItem("srmName");
            setSrmName(name);
            setError("");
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
            setError("");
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
            try {
                const params = {
                    p_regionId: Number(srmId)
                };
                const data = await fetchDynamicData(8, params);
                console.log("district dropdown", data.data);
                if (data.data) {
                    setDistrictId(data.data);
                } else if (data.response && data.status === false ) {
                    console.error("district dropdown error:", data?.response?.data);
                } else {
                    console.error("district dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        if (srmId) {
            fetchData();
        }
    }, [srmId]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const selectedParam = srmId > 0
                    ? {
                        p_reportId: Number(reportId),
                        p_regionId: Number(srmId),
                        p_districtId: Number(selectedDistrict),
                        p_startDate: (startDate),
                        p_endDate: (endDate),
                    }
                    /*  [srmId, selectedDistrict, startDate, endDate] */
                    : dmId > 0
                        ?
                        {
                            p_reportId: Number(reportId),
                            p_regionId: Number(0),
                            p_districtId: Number(dmId),
                            p_startDate: (startDate),
                            p_endDate: (endDate),
                        }
                        :
                        {
                            p_reportId: Number(reportId),
                            p_regionId: Number(selectedRegion),
                            p_districtId: Number(selectedDistrict),
                            p_startDate: (startDate),
                            p_endDate: (endDate),
                        };

                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(107, selectedParam);
                console.log(`chartdata ${reportId} :`, data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setChartData(data.data[3]);
                    setIsClient(true);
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
            finally {
                setIsLoading(false);
            }
        };
        if (reportId && reportId[0] && startDate && endDate && srmId >= 0 && dmId >= 0) {
            console.log("srm:", srmId, "dmId:", dmId);
            fetchData();
        }
    }, [refreshKey, reportId, srmId, dmId, selectedRegion, selectedDistrict, startDate, endDate]);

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

    const handleRegionDistrictShopFilterChange = async (values) => {
        // Check if the values have changed
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedRegion !== values.selectedRegion
            //selectedShopNo !== values.selectedShopNo
        ) {
            setSelectedDistrict(values.selectedDistrict);
            setSelectedRegion(values.selectedRegion);
            // setSelectedShopNo(values.selectedShopNo);
        }
    };

    const handleDistrictSelection = (values) => {
        //setShopNo([]);
        setSelectedDistrict(values.value);
        // setSelectedShopNo(0);
    };

    /*   const handleShopSelection = (values) => {
          setSelectedShopNo(values.value);
      };
    */
    return (
        <div className='relative pb-8'>
            {error && <ErrorModal message={error} />}
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            </div>
            <DateFilter onFilterChange={handleFilterChange} />
            {srmId === 0 && dmId === 0 ? (
                <FilterRegionDistrictShop onFilterChange={handleRegionDistrictShopFilterChange} />
            ) : null}

            {srmId > 0 ? (<>
                {/* Div for Region Name */}
                <div className='box box-body grid-col-2 z-30 flex-row justify-start items-center gap-4 border-none drop-shadow-lg'>
                    <span className="font-semibold text-gray-700"> Region Name:
                        <span className="text-blue-600"> {srmName}</span>
                    </span>

                    <>
                        {/* Div for Dropdowns */}
                        {districtId.length > 0 && srmId !== 0 && (
                            <>
                                {/*                             <div className='box box-body z-30 flex-row justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
 */}                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={districtId}
                                    valueKey="districtId" // Key in data to be used as value
                                    labelKey="districtName" // Key in data to be used as label
                                    placeholder="--Select District--"
                                    onSelectionChange={handleDistrictSelection}
                                />

                                {/* Shop Number Dropdown */}

                                {/*  </div> */}
                            </>
                        )}

                    </>
                </div>
            </>

            ) : null}

            {dmId > 0 && srmId === 0 && (
                <>
                    {/* Div for District Name */}
                    <div className='box box-body z-30 flex-row justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                        <span className="font-semibold text-gray-700"> District Name:
                            <span className="text-blue-600"> {districtName}</span>
                        </span>
                    </div>

                </>
            )}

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
                        )
                            : chartData?.data && chartData?.data[3].length
                                ? (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />) : "No data found"}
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
                    null // <div className="box-body">No data found</div>
                )}
            </div>
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;

