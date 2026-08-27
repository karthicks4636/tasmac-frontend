// pages\dashboard\sales\dashboard\tnt-log-reports\tnt-report.js
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from "next/router";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorModal from '@/component/modals/errorModal';
// import DateFilter from '@/shared/filters/dateFilter';
import { getErrorMessage } from '@/component/error-handling/error-handler';
import fetchdashboardTntLogReports from '@/shared/fetch-apis/dashboardTntLogReports';
import DateTimeTextFilter from '@/shared/filters/dateTimeFilter';
import MultiColorButton from "@/component/multicolorButton";
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';

const ReportPage = () => {
    const router = useRouter();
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
    const [responseTime, setResponseTime] = useState(0);
    const [startDate, setStartDate] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // const time = Number(responseTime);
                // const data = await fetchdashboardTntLogReports(startDate, time);
                const params = {
                    startDateTime: startDate,
                    p_responseTime: Number(responseTime),
                };
                const data = await fetchDynamicData(106, params);
                console.log("chartdata:", data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    // setChartData(data);
                    // setTempData(data);
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    // setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                    setIsClient(true);
                    setError("");
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error("API 106 error:", error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (startDate) {
            fetchData();
        }
    }, [refreshKey, startDate, responseTime]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate || responseTime !== value.responseTime) {
            setStartDate(value.startDate);
            setResponseTime(value.responseTime);
            // setFilterReset(prevKey => prevKey + 1);
        }
    };

    return (
        <div className='relative pb-8'>
            {/* {error && <ErrorModal message={error} />} */}
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                <MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Back to Dashboard"
                    buttonColor="bg-blue-500 hover:bg-blue-400 rounded-md active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/dashboard/welcome/dashboard/")}
                />
            </div>
            <DateTimeTextFilter onFilterChange={handleFilterChange} loading={isLoading} />

            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : allData1.length > 0 ? (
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
//ReportPage.layout = "Sidelesslayout";

ReportPage.layout = "Contentlayout";
export default ReportPage;

