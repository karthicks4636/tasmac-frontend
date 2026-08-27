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

const Dashboard = () => {
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    // const [charts, setCharts] = useState(Array.from({ length: 8 }, () => ({
    //     data: [],
    //     title: "",
    //     chartType: "",
    //     component: <ChartComponent />,
    //     reportNo: null,
    // })));
    const [charts, setCharts] = useState([]);
    const [error, setError] = useState(null); // State to manage the error message
    const [reportsList, setReportsList] = useState([]);

    // Define dashboard ID
    const dashboardId = 1;

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);

            try {
                const data = await DashboardGetReportsListForDashboard(dashboardId);
                const reportIds = data.data[0].map(report => report.reportId);
                console.log(`fetch reports:`, reportIds);
    
                setReportsList(reportIds); // Set reportsList with report IDs
    
                // Update the charts state to match the length of reportList
                setCharts(Array.from({ length: reportIds.length }, () => ({
                    data: [],
                    title: "",
                    chartType: "",
                    component: <ChartComponent />,
                    reportNo: null,
                })));

            } catch (error) {
                console.error(`Failed to fetch data`, error);
                setError(`An error occurred while connecting to the server. \nPlease check your internet connection or contact your administrator and try again later.`);
            } finally {
                setIsLoading(false);
            }

            setIsClient(true);
        };

        fetchData();
    }, []);

    // FOR DYNAMIC CHARTS
    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);

            const updatedCharts = await Promise.all(reportsList.map(async (reportNo, index) => {
                try {
                    const dateParam = [startDate, endDate];
                    const data = await fetchDashboardFilteredData(reportNo, dateParam);
                    const parsedData = JSON.parse(data.data[4][0].title)[0]; // Assuming data structure
                    return {
                        ...charts[index],
                        data: data,
                        title: parsedData.chartTitle,
                        chartType: parsedData.chartType,
                        reportNo: reportNo
                    };
                } catch (error) {
                    console.error(`Failed to fetch data for dashboard-report:${reportNo}`, error);
                    return {
                        ...charts[index],
                        reportNo: reportNo
                    };
                }
            }));

            setCharts(updatedCharts);
            setIsLoading(false);
            setIsClient(true);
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

    return (
        <div className='relative'>
            {error && <ErrorModal message={error} />}
            <Seo title="CPE-Excise Label Dashboard" />
            <PageHeader
                // currentUser={`User: ${currentUser}`}
                activepage="Dashboard"
                mainpage="CPE-Excise Label Dashboard"
            />
            <DateFilter onFilterChange={handleFilterChange} />
            <div>
                <div className={`grid grid-cols-2 gap-x-3 gap-y-1`}>
                    {/*  ${styles.zoomSpecific} */}
                    {isLoading ? <Loader /> :
                        isClient && charts.length > 0 ? (
                        charts
                            // .filter((chart) => chart.reportNo !== 9)
                            .map((chart, index) => (
                                <div
                                    key={index}
                                    className="col-span-1"
                                >
                                    <div
                                        className="box"
                                        style={{
                                            border: "none",
                                            boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.3)",
                                        }}
                                    >
                                        <div className="box-header p-4 flex justify-between items-center">
                                            <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "16px", userSelect: "none" }}>
                                                {chart.title || "N/A"}
                                            </h5>
                                            <Link href={`/dashboard/reports-date/${chart.reportNo}`}>
                                                <i className="ri-fullscreen-line header-icon"></i>
                                            </Link>
                                        </div>
                                        <div className={`box-body p-4 ${styles.zoomSpecific}`}>

                                            {isLoading ? <Loader /> : chart.data?.data && chart.data.data[3].length ?

                                                chart.component && React.isValidElement(chart.component)
                                                    ? React.cloneElement(chart.component, {
                                                        key: chart.id,
                                                        chartType: chart.chartType,
                                                        chartData: chart.data,
                                                    })
                                                    : "No chart component available"
                                                : "No data found"
                                            }
                                        </div>
                                    </div>
                                </div>

                            ))
                    ) : <div className="box box-body">No data found</div>}
                </div>
            </div>
        </div>
    );
};
Dashboard.layout = "Contentlayout";
export default Dashboard;
