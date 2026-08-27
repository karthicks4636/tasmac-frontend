// pages\dashboard\stock\rv-stock-verification\report-265.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import MuiDataGridOpeningtock from '@/component/muiDataGrid/muiDataGridView-opening-stock';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import LocationDateFilter from '@/shared/filters/filter-region-district-shop-date/location-dateFilter';

const ReportPage = () => {
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;

                const selectedParam = {
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                    p_startDate: startDate,
                    p_endDate: endDate
                };
                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(169, selectedParam, { signal });
                console.log("fetched data for API 169 reportId 48:", data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setAllData2(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setPageTitle2(JSON.parse(data.data[4][0].title)[0].chartTitle2);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data?.message) {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error("Error fetching available reports:", error);
            }

            finally {
                setIsLoading(false);
            }
        };

        if (startDate !== null && selectedDistrict !== undefined &&
            endDate !== null && selectedDistrict !== undefined &&
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined
        ) {
            fetchData();
        }

        return () => {
            abortController?.abort(); // Cleanup on unmount
        };
    }, [refreshKey, selectedRegion, selectedDistrict, selectedShopNo, startDate, endDate]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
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
        } else {
            setRefreshKey(prevKey => prevKey + 1);
        }
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading(false); // Reset loading state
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
            <div className='box box-body flex-row justify-between box-title items-center px-4 py-3 gap-2 border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    {!isLoading && pageTitle2 ?
                        (<div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {pageTitle2}
                        </div>)
                        : ""}
                    {!isLoading && allData2.length > 0 ?
                        (<div className='flex flex-row gap-0 items-center'>
                            <button
                                id='button1'
                                type='button'
                                className='p-2 border-2 rounded-l-md rounded-r-none bg-gray-50 hover:bg-gray-100 hover:drop-shadow-lg active:scale-90 duration-200'
                                onClick={() => setAllData1(allData2)}
                            >
                                Show All: {allData2.length}
                            </button>
                            <button
                                id='button1'
                                type='button'
                                className='p-2 border-t-2 border-b-2 rounded-none bg-green-100 hover:bg-green-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                onClick={() => setAllData1(allData2.filter((item) => item.isStockCreated === 1))}
                            >
                                Show Created: {allData2.filter((item) => item.isStockCreated === 1).length}
                            </button>
                            <button
                                id='button1'
                                type='button'
                                className='p-2 border-2 rounded-r-md rounded-l-none bg-red-100 hover:bg-red-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                onClick={() => setAllData1(allData2.filter((item) => item.isStockCreated === 0))}
                            >
                                Show Pending: {allData2.filter((item) => item.isStockCreated === 0).length}
                            </button>
                        </div>)
                        : ""}
                </div>
            </div>

            <LocationDateFilter
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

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
                    <MuiDataGridOpeningtock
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
