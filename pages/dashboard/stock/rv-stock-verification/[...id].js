// pages/dashboard/stock/rv-stock-verification/[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import ExactSearch from '@/component/searchFunctions/exactSearch';
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGridView';
import DateFilter from '@/shared/filters/dateFilter';
import FilterRegionDistrictShop from '@/shared/filters/filter-region-district-shop';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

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
    const [srmId, setSrmId] = useState(null);
    const [SrmName, setSrmName] = useState("");
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [districtId, setDistrictId] = useState([]);
    const [shopNo, setShopNo] = useState([]);
    const [menuList, setMenuList] = useState([]);
    const [defaultSelectedValue, setDefaultSelectedValue] = useState(null);
    const [isSelected, setIsSelected] = useState(false);
    const [initialLoad, setInitialLoad] = useState(true);
    const [selectedVerificationId, setSelectedVerificationId] = useState(0);
    const [tempSelection, setTempSelection] = useState({
        regionId: 0,
        districtId: 0,
        shopNo: 0
    });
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
            try {
                const params = srmId > 0 ? {
                    p_regionId: Number(srmId)
                } : {
                    p_regionId: Number(tempSelection.regionId)
                };
                // 8 for district dropdown 
                const data = await fetchDynamicData(8, params);
                console.log("district dropdown", data.data);
                if (data.data) {
                    setDistrictId(data.data);
                } else if (data.response) {
                    console.error("district dropdown error:", data?.response?.data);
                } else {
                    console.error("district dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        if (tempSelection.regionId || srmId) {
            fetchData();
        }
    }, [tempSelection.regionId, srmId]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const params = dmId > 0 ? {
                    p_districtId: Number(dmId)
                } : {
                    p_districtId: Number(tempSelection.districtId)
                };
                //11 for rv shop dropdown lists
                const data = await fetchDynamicData(11, params);
                console.log("shop dropdown", data);
                if (data.data) {
                    setShopNo(data.data);
                } else if (data.response) {
                    console.error("shop dropdown error:", data?.response?.data);
                } else {
                    console.error("shop dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        if (tempSelection.districtId || dmId) {
            fetchData();
        }
    }, [tempSelection.districtId, dmId]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            //debugger;
            try {
                const selectedParam = srmId > 0
                    ?
                    {
                        p_reportId: Number(reportId[0]),
                        p_regionId: Number(srmId),
                        p_districtId: Number(selectedDistrict),
                        p_shopNo: Number(selectedShopNo),
                        p_fromDate: startDate,
                        p_todate: endDate
                    }
                    : dmId > 0
                        ?
                        {
                            p_reportId: Number(reportId[0]),
                            p_regionId: Number(0),
                            p_districtId: Number(dmId),
                            p_shopNo: Number(selectedShopNo),
                            p_fromDate: startDate,
                            p_todate: endDate
                        }
                        :
                        {
                            p_reportId: Number(reportId[0]),
                            p_regionId: Number(selectedRegion),
                            p_districtId: Number(selectedDistrict),
                            p_shopNo: Number(selectedShopNo),
                            p_fromDate: startDate,
                            p_todate: endDate
                        };
                console.log("param log before API call:", selectedParam);
                /// 117 for api/rv-stock-verification-report
                const data = await fetchDynamicData(117, selectedParam);
                console.log("chartdata:", data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setChartData(data.data[3]);
                    setIsClient(true);
                    setError("");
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
    }, [refreshKey, reportId, selectedRegion, srmId, dmId, selectedDistrict, selectedShopNo, startDate, endDate]);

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

    const handleChange = (value) => {
        setIsSelected(true);
        setSelectedVerificationId(value.value); // Set verificationId
        setDefaultSelectedValue(value.label.split('-')[0]); // Update selected shop
    };

    const handleSubmit = () => {
        if (selectedVerificationId && defaultSelectedValue) {
            router.push(
                `/dashboard/stock/rv-stock-verification/report-266/?verificationId=${selectedVerificationId}&shopNo=${defaultSelectedValue}`
            );
        } else {
            alert("Please select a shop number before submitting.");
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
            selectedRegion !== values.selectedRegion ||
            selectedShopNo !== values.selectedShopNo
        ) {
            setSelectedDistrict(values.selectedDistrict);
            setSelectedRegion(values.selectedRegion);
            setSelectedShopNo(values.selectedShopNo);
        }
    };

    const handleDistrictSelection = (values) => {
        setShopNo([]);
        setSelectedDistrict(values.value);
        setSelectedShopNo(0);
    };

    const handleShopSelection = (values) => {
        setSelectedShopNo(values.value);
    };

    return (
        <div className='relative'>
            {/*             {error && <ErrorModal message={error} />}
 */}            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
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
                <div className='box box-body z-30 flex-row justify-start items-center gap-8 border-none drop-shadow-lg'>
                    {/* Div for Region Name */}
                    <span className="font-semibold text-gray-700"> Region Name:
                        <span className="text-blue-600"> {SrmName}</span>
                    </span>

                    {/* Div for Dropdowns */}
                    {districtId.length > 0 && srmId !== 0 ? (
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
                                    valueKey="shopNo" // Key in data to be used as value
                                    labelKey="shopNo" // Key in data to be used as label
                                    placeholder="--Select Shop Number--"
                                    onSelectionChange={handleShopSelection}
                                />
                            ) : null}
                        </>
                    ) : null}
                </div>
            </>
            ) : null}

            {dmId > 0 && srmId === 0 && (
                <>
                    <div className='box box-body z-30 flex-row justify-start items-center gap-8 border-none drop-shadow-lg'>
                        {/* District Name */}
                        <span className="font-semibold text-gray-700"> District Name:
                            <span className="text-blue-600"> {districtName}</span>
                        </span>

                        {/* Shop Number Dropdown */}
                        {dmId && shopNo.length > 0 ? (
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={shopNo}
                                valueKey="shopNo" // Key in data to be used as value
                                labelKey="shopNo" // Key in data to be used as label
                                placeholder="--Select Shop Number--"
                                onSelectionChange={handleShopSelection}
                            />
                        ) : null}
                    </div>
                </>
            )}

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
