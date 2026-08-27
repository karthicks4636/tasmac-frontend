import React, { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/styles/zoom.module.css";
import Seo from "@/shared/layout-components/seo/seo";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Loader from "@/shared/layout-components/loader/loader";
import UserDropdown from '@/shared/layout-components/page-header/userDropdown';
// import ChartComponent from "@/shared/testing/commonChartComponent";
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import fetchGridData from '@/shared/data/chartData/fetchGridData';
import fetchWidgetData from "@/shared/dashboard/fetchWidgetData";
import TimeRangeDropdown from "@/shared/layout-components/dropdown/timeRangeDropdown";
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import SearchData from "@/component/searchFunction";
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import MultiColorButton from "@/component/multicolorButton";
import CombinedChartComponent from '@/shared/testing/testCombinedChart';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
const Dashboard = () => {
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState("");
    const [widgetData1, setWidgetData1] = useState([]);
    const [widgetData2, setWidgetData2] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [chartData, setChartData] = useState({});
    const [allData, setAllData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    // Use a single state to manage all charts' data, titles, and types
    const [charts, setCharts] = useState(Array.from({ length: 8 }, () => ({
        data: [],
        title: "",
        chartType: "",
        component: <ChartComponent />,
        endpoint: "",
        reportNo: null,
        timeRange: 5,
    })));

    // Dynamically set report numbers for each chart
    const chartReportNumbers = [308, 309, 310, 311, 312, 313, 314, 315];

    // FOR DYNAMIC CHARTS
    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);
            const roleId = localStorage.getItem('roleId') || "1";
            const roleName = localStorage.getItem('roleName') || "Excise Commissioner";
            setCurrentUser(roleName);

            const updatedCharts = await Promise.all(chartReportNumbers.map(async (reportNo, index) => {
                try {
                    const data = await fetchGridData("dashboard-report", reportNo, roleId, charts[index].timeRange);
                    const parsedData = JSON.parse(data.data[4][0].title)[0]; // Assuming data structure
                    return {
                        ...charts[index],
                        data: data,
                        title: parsedData.chartTitle,
                        chartType: parsedData.chartType,
                        endpoint: "dashboard-report",
                        reportNo: reportNo
                    };
                } catch (error) {
                    console.error(`Failed to fetch data for dashboard-report:${reportNo}`, error);
                    return {
                        ...charts[index],
                        endpoint: "dashboard-report",
                        reportNo: reportNo
                    };
                }
            }));

            setCharts(updatedCharts);
            setIsLoading(false);
            setIsClient(true);
        };

        fetchData();
    }, [currentUser]);

    // FOR WIDGET
    // useEffect(() => {
    //     const fetchData = async () => {
    //         try {
    //             const data = await fetchWidgetData(1);
    //             const firstData = JSON.parse(data[0][0].dashboardData);
    //             setWidgetData1(firstData);
    //             const secondData = JSON.parse(data[0][0].dashboardData).slice(4, 7);
    //             setWidgetData2(secondData);
    //         } catch (error) {
    //             console.log(error);
    //         }
    //     };

    //     fetchData();
    // }, []);

    const handleTimeRange = (values, chartIndex) => {
        // Update the timeRange for the specific chart
        setCharts(prevCharts => {
            const updatedCharts = [...prevCharts];
            updatedCharts[chartIndex] = {
                ...prevCharts[chartIndex],
                timeRange: values.timeRange,
            };
            return updatedCharts;
        });

        // Fetch data for the specific chart with the updated timeRange
        const fetchDataForChart = async () => {
            setIsLoading(true);
            const roleId = localStorage.getItem('roleId') || "1";
            const reportNo = chartReportNumbers[chartIndex];

            try {
                const data = await fetchGridData("dashboard-report", reportNo, roleId, values.timeRange);
                const parsedData = JSON.parse(data.data[4][0].title)[0];

                setCharts(prevCharts => {
                    const updatedCharts = [...prevCharts];
                    updatedCharts[chartIndex] = {
                        ...prevCharts[chartIndex],
                        data: data,
                        title: parsedData.chartTitle,
                        chartType: parsedData.chartType,
                        endpoint: "dashboard-report",
                        reportNo: chartReportNumbers[chartIndex]
                    };
                    return updatedCharts;
                });

                setIsLoading(false);
            } catch (error) {
                console.error(`Failed to fetch data for dashboard-report:${reportNo}`, error);
                setIsLoading(false);
            }
        };

        fetchDataForChart();
    };

    return (
        <div>
            <Seo title="Stock Inwarding Dashboard" />
            <PageHeader
                // currentUser={`User: ${currentUser}`}
                activepage="Dashboard"
                mainpage="Stock Inwarding Dashboard"
            />
            <div>
                <div className={`grid grid-cols-2 gap-x-3 gap-y-1`}>
                    {/*  ${styles.zoomSpecific} */}
                    {isClient ? (
                        charts
                            .filter((chart) => chart.reportNo !== 9)
                            .map((chart, index) => (
                                <div
                                    key={index}
                                    className="col-span-1"
                                // style={{ display: chart.data == null ? "none" : "flex" }}
                                > {/* Individual columns */}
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
                                            <TimeRangeDropdown onMenuSelect={handleTimeRange} /> &nbsp;
                                            <Link href={`/dashboard/reports/${chart.reportNo}`}>
                                                <i className="ri-fullscreen-line header-icon"></i>
                                            </Link>
                                        </div>
                                        <div className="box-body p-4">

                                            {isLoading ? <Loader /> :

                                                React.cloneElement(chart.component, {
                                                    key: chart.id, // Assume chart.id is unique
                                                    chartType: chart.chartType,
                                                    chartData: chart.data,
                                                })
                                            }
                                        </div>
                                    </div>
                                </div>

                            ))
                    ) : null}
                </div>
            </div>
        </div>
    );
};
Dashboard.layout = "Contentlayout";
export default Dashboard;
