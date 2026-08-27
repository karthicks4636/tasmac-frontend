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
    // Use a single state to manage all charts' data, titles, and types
    const [charts, setCharts] = useState(Array.from({ length: 5 }, () => ({
        data: [],
        title: "",
        chartType: "",
        component: <ChartComponent />,
        endpoint: "",
        reportNo: null,
        timeRange: 5,
    })));

    // Dynamically set endpoints and report numbers for each chart
    const chartEndpoints = [
        "Dashboard_cpe_reportNo9", "Dashboard_cpe_reportNo10",
        "Dashboard_cpe_reportNo19", "Dashboard_cpe_reportNo13", "Dashboard_cpe_reportNo15"
    ];
    const chartReportNumbers = [9, 10, 19, 13, 15];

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

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchGridData("dashboard-report", 9, 1);
                setChartData(data);
                setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await fetchWidgetData(1);
                const firstData = JSON.parse(data[0][0].dashboardData);
                setWidgetData1(firstData);
                const secondData = JSON.parse(data[0][0].dashboardData).slice(4, 7);
                setWidgetData2(secondData);
            } catch (error) {
                console.log(error);
            }
        };

        fetchData();
    }, []);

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
            const roleId = localStorage.getItem('roleId');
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

    const handleTimeRangeCombined = (values) => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchGridData("dashboard-report", 9, 1, values.timeRange);
                setChartData(data);
                setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchData();
    };

    return (
        <div>
            <Seo title="CPE-ENA/RS Dashboard" />
            <PageHeader
                currentUser={`User: ${currentUser}`}
                activepage="Dashboard"
                mainpage="CPE-ENA/RS"
            />
            <div >
                <div className={`grid grid-cols-1 gap-3`}> {/* className={styles.zoomPage} */}
                    {/* Render the larger chart first if it exists */}
                    {isClient ? (
                        charts
                            .filter((chart) => chart.reportNo === 9)
                            .map((chart, index) => (
                                <div key={index} className="col-span-1">
                                    {/* Full width */}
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
                                                style={{ fontSize: "16px", userSelect: "none" }}
                                            >
                                                {pageTitle ? pageTitle : "N/A"}
                                            </h5>
                                            <TimeRangeDropdown onMenuSelect={handleTimeRangeCombined} /> &nbsp;
                                            <Link href={`/testing/9/`}>
                                                <i className="ri-fullscreen-line header-icon"></i>
                                            </Link>
                                        </div>
                                        <div className={`box-body p-4 ${styles.zoomSpecific}`}>
                                            {isLoading ? <Loader /> : chartData && (<CombinedChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} endpoint={"enarsCombinedChart1"} level={2} />)}
                                            {/* {isLoading ? <Loader /> : chartData && (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />)} */}
                                        </div>
                                    </div>
                                </div>
                            ))
                    ) : null}
                </div>
                <div className={`flex gap-x-4`}>
                    {widgetData1.length > 0 ? (<div className="flex-2">
                        <div
                            className="box overflow-hidden bg-gradient-to-b from-indigo-400 to-blue-200 font-bold hover:text-white h-4/5 hover:scale-105 duration-300"
                            style={{
                                border: "none",
                                // boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.3)",
                                boxShadow: "6px 6px 12px #c5c5c5, -1px -1px 12px #ffffff",
                                userSelect: "none"
                            }}
                        >
                            <div className="box-body">
                                <div className="flex-center mb-4">
                                    <h5 className="box-title text-center">{widgetData1[9].widgetTitle}</h5>
                                </div>
                                <div className="grid grid-cols-7 gap-2">
                                    <div className="col-span-1 px-4">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[9].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[9].value !== null ? widgetData1[9].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[10].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[10].value !== null ? widgetData1[10].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[11].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[11].value !== null ? widgetData1[11].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[12].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[12].value !== null ? widgetData1[12].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[13].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[13].value !== null ? widgetData1[13].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[14].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[14].value !== null ? widgetData1[14].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="col-span-1 border-l-4 border-gray-100 px-6">
                                        <div className="ltr:mr-2 rtl:ml-2 my-auto">
                                            {/* <span className="avatar rounded-full bg-primary text-white text-xl p-3">
                                                <i className="ri-pulse-line leading-none"></i>
                                            </span> */}
                                            {widgetData1[15].widgetName}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-2xl text-gray-800 dark:text-white font-medium">
                                                {widgetData1[15].value !== null ? widgetData1[15].value : "N/A"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>) : null}
                </div>
                <div className={`grid grid-cols-2 gap-3`}>
                    {/* Render the rest of the charts */}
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
                                        <div className={`box-body p-4 ${styles.zoomSpecific}`}>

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
