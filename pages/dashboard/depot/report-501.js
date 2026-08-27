// pages\dashboard\sales\dashboard\report-location-product-startDate-endDate\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import LocationDateFilter1 from '@/shared/filters/filter-region-district-depot-date/location-dateFilter';

const ReportPage = () => {

    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [chartData, setChartData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [severity, setSeverity] = useState('error');
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            debugger;
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                const params = {
                    // p_reportId: Number(reportId[0]),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_depotId: Number(selectedDepot),
                    p_startDate: startDate,
                    p_endDate: endDate

                };
                console.log("param log before API call:", params);
                const data = await fetchDynamicData(184, params, { signal });
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setChartData(data.data[3]);
                    setIsClient(true);
                    setError("");
                    setSeverity('info');
                } else if (data.message === "canceled") {
                    setError("Request canceled");
                    setSeverity('info');
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                    setSeverity('info');
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                    setSeverity('info');
                }
            } catch (error) {
                console.error(error);
                setError(error.message);
                setSeverity('error');
            }
            finally {
                setIsLoading(false);
            }
        };
       
        if (startDate && endDate) {
            if (
                startDate !== null && startDate !== undefined &&
                endDate !== null && endDate !== undefined &&
                selectedDistrict !== null && selectedDistrict !== undefined &&
                selectedRegion !== null && selectedRegion !== undefined &&
                selectedDepot !== null && selectedDepot !== undefined
            ) {
                setError(null);
                fetchData();
            }
        } else {
            setError('Please select valid dates');
            setSeverity('info');
        }

        return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    }, [refreshKey, selectedRegion, selectedDistrict, selectedDepot, startDate, endDate]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    useEffect(() => {
        if (!startDate || !endDate) {
            setError('Please select valid dates');
            setSeverity('info');
        }
    }, [startDate, endDate]);

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);

        if (
            (value.selectedDistrict !== undefined && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion !== undefined && value.selectedRegion !== selectedRegion) ||
            (value.selectedDepot !== undefined && value.selectedDepot !== selectedDepot) ||
            (value.startDate !== undefined && value.startDate !== startDate) ||
            (value.endDate !== undefined && value.endDate !== endDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedDepot(value.selectedDepot);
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
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}

            </div>

            <LocationDateFilter1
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
                    <ErrorMessageBox errorMessage={error} setSeverity={severity} />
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
