// pages\dashboard\dashboard\product-information.js
import React, { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/styles/zoom.module.css";
import Seo from "@/shared/layout-components/seo/seo";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Loader from "@/shared/layout-components/loader/loader";
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import fetchDashboardFilteredData from '@/shared/fetch-apis/fetchDashboardFilteredData';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import DateFilter from '@/shared/filters/dateFilter';
import ErrorModal from '@/component/modals/errorModal';
import DashboardGetReportsListForDashboard from "@/shared/fetch-apis/dashboard-get-reports-list-for-dashboard";
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';

const Dashboard = () => {
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [allData, setAllData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [isLoading1, setIsLoading1] = useState(true);
    const [error1, setError1] = useState({}); // State to manage the error message
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    // const [charts, setCharts] = useState(Array.from({ length: 8 }, () => ({
    //     data: [],
    //     title: "",
    //     chartType: "",
    //     component: <ChartComponent />,
    //     reportNo: null,
    // })));
    const [charts, setCharts] = useState([]);
    const [errors, setErrors] = useState({}); // State to manage the error message
    const [error, setError] = useState({}); // State to manage the error message
    const [reportsList, setReportsList] = useState([]);

    // Define dashboard ID
    const dashboardId = 15;

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading1(true);
            setAllData([]);
            setColumns([]);
            try {
                const params = {
                    p_reportId: Number(300),
                    p_startDate: startDate,
                    p_endDate: endDate,
                };
                const data = await fetchDynamicData(95, params);
                console.log("chartdata:", data);
                if (data.data) {
                    setAllData(data.data[1]);
                    setColumns(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setIsClient(true);
                    setError1("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError1(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError1(data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading1(false);
            }
        };
        if (startDate && endDate) {
            fetchData();
        }
    }, [refreshKey, startDate, endDate]);

    useEffect(() => {
        checkAndHandleSession();

        const fetchData = async () => {
            setIsLoading(true);
            setError(""); // Reset the error state before fetching

            try {
                const params = {
                    p_dashboardId: dashboardId,
                };
                const data = await fetchDynamicData(10, params);
                console.log(`Fetch reports list for dashboard:`, data);

                if (data?.data) {
                    const reportIds = data.data.map((report) => report.reportId);

                    setReportsList(reportIds); // Set reportsList with report IDs

                    // Update the charts state to match the length of reportList
                    setCharts(
                        Array.from({ length: reportIds.length }, () => ({
                            data: [],
                            title: "",
                            chartType: "",
                            component: <ChartComponent />,
                            reportNo: null,
                        }))
                    );
                } else if (data?.response && data.status === false) {
                    // Server-side error (e.g., invalid data format or custom error message)
                    console.error("Application error:", data.response.data.message);
                    setError(data.response.data.message || "An error occurred while fetching data.");
                } else {
                    // Fallback for unexpected scenarios
                    // throw new Error(data.message || "Unexpected error occurred.");
                    console.error("Server error:", data.message);
                    setError(data.message || "An unexpected error occurred.");
                }
            } catch (error) {
                console.error("Fetch failed:", error);
                setError(error.message || "An unexpected error occurred while fetching dashboard report list.");
            } finally {
                setIsLoading(false);
            }

            setIsClient(true);
        };

        fetchData();
    }, []);

    // FOR DYNAMIC CHARTS
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setIsClient(false);

            const errorMap = {}; // Temporary map to store errors for each chart
            try {
                const updatedCharts = await Promise.all(
                    reportsList.map(async (reportNo, index) => {
                        try {
                            const params = {
                                p_reportId: reportNo,
                                p_startDate: startDate,
                                p_endDate: endDate,
                            };
                            const data = await fetchDynamicData(95, params);

                            if (data.data) {
                                const parsedData = JSON.parse(data.data[4][0].title)[0];
                                return {
                                    ...charts[index],
                                    data: data,
                                    title: parsedData.chartTitle,
                                    chartType: parsedData.chartType,
                                    reportNo: reportNo,
                                };
                            } else if (data.response && data.status === false) {
                                console.error("Application error:", data.response.data.message);
                                errorMap[reportNo] = data.response.data.message;
                            } else {
                                console.error("Server error:", data.message);
                                errorMap[reportNo] = data.message;
                            }

                            // Return a chart object with minimal information if an error occurred
                            return {
                                ...charts[index],
                                reportNo: reportNo,
                            };
                        } catch (innerError) {
                            console.error(`Failed to fetch data for report:${reportNo}`, innerError);
                            errorMap[reportNo] = innerError.message || "Error fetching data";
                            return {
                                ...charts[index],
                                reportNo: reportNo,
                            };
                        }
                    })
                );

                setCharts(updatedCharts);
                setErrors(errorMap); // Update state with errors for each chart
            } catch (error) {
                console.error("Error while fetching chart data:", error);
                setErrors({ global: error.message || "An unexpected error occurred" });
            } finally {
                setIsLoading(false);
                setIsClient(true);
            }
        };

        if (startDate && endDate && reportsList.length > 0) {
            fetchData();
        }
    }, [startDate, endDate, reportsList]);

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate || endDate !== value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
        }
    };

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    return (
        <div className="relative">
            {/* Display global error modal if present */}
            {/* {error && <ErrorModal message={error} />} */}
            <Seo title="Product Information Dashboard" />
            <PageHeader
                activepage="Dashboard"
                mainpage="Product Information Dashboard"
            />
            <DateFilter onFilterChange={handleFilterChange} />
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading1 ? (
                    <div className="box-body"><Loader /></div>
                ) : error1 ? <ErrorMessageBox errorMessage={error1} />
                    : allData.length > 0 ? (
                        <MuiDataGrid
                            columns={columns}
                            rows={allData}
                            pageTitle={pageTitle}
                            isRefreshed={handleRefresh}
                            onSearch={allData ? allData : null}
                        />
                    ) : (
                        <div className="box-body">No data found</div>
                    )}
            </div>
            <div>
                <div className={`grid grid-cols-2 gap-x-3 gap-y-1`}>
                    {/* Show loader if data is loading */}
                    {isLoading ? (
                        <Loader />
                    ) : charts.length > 0 ? (
                        charts.map((chart, index) => (
                            <div key={index} className="col-span-1">
                                <div
                                    className="box"
                                    style={{
                                        border: "none",
                                        boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.3)",
                                    }}
                                >
                                    <div className="box-header p-4 flex justify-between items-center">
                                        <h5
                                            className="box-title text-gray-600 dark:text-white dark:hover:text-white"
                                            style={{
                                                fontSize: "16px",
                                                userSelect: "none",
                                            }}
                                        >
                                            {chart.title || "N/A"}
                                        </h5>
                                        <Link href={`/dashboard/reports-date/${chart.reportNo}`}>
                                            <i className="ri-fullscreen-line header-icon"></i>
                                        </Link>
                                    </div>
                                    <div className={`box-body p-4 ${styles.zoomSpecific}`}>
                                        {/* Show error specific to this chart */}
                                        {errors[chart.reportNo] ? (
                                            <ErrorMessageBox errorMessage={errors[chart.reportNo]} />
                                        ) : chart.data?.data && chart.data.data[3].length ? (
                                            chart.component && React.isValidElement(chart.component) ? (
                                                React.cloneElement(chart.component, {
                                                    key: chart.id,
                                                    chartType: chart.chartType,
                                                    chartData: chart.data,
                                                })
                                            ) : (
                                                "No chart component available"
                                            )
                                        ) : (
                                            "No data found"
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )
                        : error ?
                            (<div className="col-span-2 box box-body">
                                <ErrorMessageBox errorMessage={error} />
                            </div>)
                            : (<div className="col-span-2 box box-body">No data found</div>)
                    }
                </div>
            </div>
        </div>
    );
};
Dashboard.layout = "Contentlayout";
export default Dashboard;
