// pages\dashboard\log-reports\dashboard-logs-45.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import styles from "@/styles/zoom.module.css";
import MultiColorButton from "@/component/multicolorButton";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import DateFilter from '@/shared/filters/dateFilter';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import SingleDateFilter from '@/shared/filters/single-date-filter';
import RunningWithErrorsIcon from '@mui/icons-material/RunningWithErrors';
import Alert from '@mui/material/Alert';
import BarChartIcon from '@mui/icons-material/BarChart';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import LiquorIcon from '@mui/icons-material/Liquor';
import ShoppingBagIcon from '@mui/icons-material/ShoppingBag';

const ReportPage = () => {
    const router = useRouter();
    const [allData, setAllData] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [chartData, setChartData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [selectedDate, setSelectedDate] = useState(null);
    const [abortController, setAbortController] = useState(null); // State to store AbortController
    const [alertMessage, setAlertMessage] = useState(""); // State to store AbortController
    const [alertType, setAlertType] = useState("info"); // State to store AbortController

    const serverConnection = [
        { serverName: "Dashboard", serverId: 161, mongoServerId: 173, icon: <BarChartIcon /> },
        { serverName: "TNT Depot", serverId: 170, mongoServerId: 181, icon: <LocalShippingIcon /> },
        { serverName: "TNT Supplier", serverId: 171, mongoServerId: 182, icon: <LiquorIcon /> },
        { serverName: "TNT RV Shop", serverId: 172, mongoServerId: 180, icon: <ShoppingBagIcon /> },
    ];
    const [selectedConnection, setSelectedConnection] = useState(serverConnection[0]);

    useEffect(() => {
        checkAndHandleSession();

        const fetchData = async () => {
            setIsLoading(true);
            setAllData([]);
            setColumns([]);
            // setChartData(null);
            setPageTitle("");
            setAlertMessage("");
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;

                const params = {
                    p_dateTime: selectedDate,
                };
                const data = await fetchDynamicData(selectedConnection.serverId, params, { signal });
                console.log(`fetching data for ${selectedConnection.serverName} API ${selectedConnection.serverId}:`, data);
                if (data.data) {
                    setAllData(data.data[1]);
                    setAllData2(data.data[1]);
                    setColumns(JSON.parse(data.data[0][0].reportHeaders));
                    // setChartData(data);
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setPageTitle2(JSON.parse(data.data[4][0].title)[0].chartTitle2);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    // setError(data.message);
                    setError(data.message === "canceled" ? "" : data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading(false);
            }
        };

        const fetchData2 = async () => {
            setIsLoading(true);
            setAllData([]);
            setColumns([]);
            // setChartData(null);
            setPageTitle("");
            setAlertMessage("");
            setError("");
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;

                const params = {
                    p_dateTime: selectedDate,
                };
                const data = await fetchDynamicData(selectedConnection.mongoServerId, params, { signal });
                console.log(`fetching data for ${selectedConnection.serverName} API ${selectedConnection.mongoServerId}:`, data);
                if (data.data) {
                    setAllData(data.data[1]);
                    setAllData2(data.data[1]);
                    setColumns(data.data[0][0].reportHeaders);
                    setPageTitle(data.data[2][0]?.reportTitle[0]?.title1);
                    setPageTitle2(data.data[2][0]?.reportTitle[1]?.title2);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    // setError(data.message);
                    setError(data.message === "canceled" ? "" : data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading(false);
            }
        };

        if (selectedDate) {
            // Convert `selectedDate` to YYYY-MM-DD format
            const selectedDateFormatted = selectedDate?.substring(0, 10);

            // Get today's and yesterday's dates in YYYY-MM-DD format
            const today = new Date().toISOString().split("T")[0];
            const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0]; // 86400000ms = 1 day
            console.log("Today: ", today);
            console.log("Yesterday: ", yesterday);
            console.log("selectedDate: ", selectedDate);
            console.log("selectedDate: ", selectedDateFormatted);

            if (selectedDateFormatted === today || selectedDateFormatted === yesterday) {
                fetchData();
            } else {
                fetchData2();
            }
        }
        return () => abortController?.abort();
    }, [refreshKey, selectedDate, selectedConnection]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        if (selectedDate !== value.startDate) {
            setSelectedDate(value.startDate);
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

            <div
                className='w-full bg-gray-50 z-10 border-none mb-4 flex justify-between items-center max-h-10 overflow-hidden drop-shadow-md'
                style={{ borderRadius: "0 0 8px 8px" }}
            >
                <PageHeader
                    currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    activepage="Log Reports"
                    mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                />
                <div className='font-bold text-sm text-gray-600 py-4 px-3'>
                    {!isLoading && pageTitle2 ? pageTitle2 : null}
                </div>
            </div>

            {/* <DateFilter onFilterChange={handleFilterChange} loading={isLoading} /> */}
            <div className='flex flex-wrap gap-4 justify-center items-center mb-4'>
                {serverConnection?.map((server) => (
                    // <div key={server.serverId} className='bg-white p-2 rounded-md z-10'>
                    <MultiColorButton
                        key={server.serverId}
                        id={`${server.serverId}-button`}
                        label={server.serverName}
                        buttonColor={`px-8 py-3 text-lg text-gray-400 font-bold rounded-md ${selectedConnection?.serverId === server?.serverId
                            ? "bg-blue-400 hover:bg-blue-400 text-white"
                            : "bg-blue-200 hover:bg-blue-200 hover:text-gray-500 active:scale-90"
                            } w-auto min-w-28`}
                        onClick={() => selectedConnection?.serverId !== server?.serverId ? setSelectedConnection(server) : null}
                        icon={server.icon}
                    />
                    // </div>
                ))}
            </div>

            <div className='box border-none drop-shadow-lg select-none'>
                <div className='box-header flex flex-wrap justify-between items-center gap-2'>
                    <div className='font-bold text-base'>{isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}</div>
                    {/* {!isLoading && pageTitle2 ?
                        (<div className='font-bold text-base p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {pageTitle2}
                        </div>)
                        : ""} */}
                    {!isLoading && allData2.length > 0 ?
                        (<div className='flex flex-row flex-wrap gap-2 justify-start font-bold text-base items-center'>
                            <button
                                id='button1'
                                type='button'
                                className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100 hover:drop-shadow-lg active:scale-90 duration-200'
                                onClick={() => setAllData(allData2)}
                            >
                                Total Count: {allData2.length}
                            </button>
                            <button
                                id='button2'
                                type='button'
                                className='p-2 bg-green-200 border-2 rounded-md hover:bg-green-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                                // onClick={() => setAllData(allData2.filter(param => param.process_status === 1))}
                                onClick={() => {
                                    const failedCount = allData2.filter(param => param.process_status === 1).length;
                                    const totalCount = allData2.length;
                                    const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                    setAllData(allData2.filter(param => param.process_status === 1));
                                    setAlertType("info");
                                    setAlertMessage(`${failurePercent}% of success records detected out of ${totalCount} records in last 1hr.`);
                                }}
                            >
                                Success Count: {allData2.filter(param => param.process_status === 1).length}
                            </button>
                            <button
                                id='button3'
                                type='button'
                                className='p-2 bg-red-200 border-2 rounded-md hover:bg-red-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                                onClick={() => {
                                    const failedCount = allData2.filter(param => param.process_status === 0).length;
                                    const totalCount = allData2.length;
                                    const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                    setAllData(allData2.filter(param => param.process_status === 0));
                                    setAlertType(failedCount > 0 ? "warning" : "info");
                                    setAlertMessage(`${failurePercent}% of failures were detected out of ${totalCount} records in last 1hr.`);
                                }}
                            >
                                Failure Count: {allData2.filter(param => param.process_status === 0).length}
                            </button>
                            <button
                                id='button4'
                                type='button'
                                label='Delayed Response'
                                className='flex gap-2 p-2 bg-red-200 border-2 rounded-md hover:bg-red-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                                // onClick={() => setAllData(allData2.filter(param => Number(param.duration) >= 5000))}
                                onClick={() => {
                                    const failedCount = allData2.filter(param => Number(param.duration) >= 5000).length;
                                    const totalCount = allData2.length;
                                    const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                    setAllData(allData2.filter(param => Number(param.duration) >= 5000));
                                    setAlertType(failedCount > 0 ? "warning" : "info");
                                    setAlertMessage(`${failurePercent}% of delayed responses detected out of ${totalCount} records in last 1hr.`);
                                }}
                            >
                                <RunningWithErrorsIcon />
                                Delayed Response Count: {allData2.filter(param => Number(param.duration) >= 5000).length}
                            </button>
                        </div>)
                        : ""}
                </div>
                {/* {!isLoading && allData2.length > 0 ?
                    (<div className='box-body flex flex-row flex-wrap gap-2 justify-start font-bold text-base items-center px-4 py-3'>
                        <button
                            id='button1'
                            type='button'
                            className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100 hover:drop-shadow-lg active:scale-90 duration-200'
                            onClick={() => setAllData(allData2)}
                        >
                            Total Count: {allData2.length}
                        </button>
                        <button
                            id='button2'
                            type='button'
                            className='p-2 bg-green-200 border-2 rounded-md hover:bg-green-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                            // onClick={() => setAllData(allData2.filter(param => param.process_status === 1))}
                            onClick={() => {
                                const failedCount = allData2.filter(param => param.process_status === 1).length;
                                const totalCount = allData2.length;
                                const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                setAllData(allData2.filter(param => param.process_status === 1));
                                setAlertType("info");
                                setAlertMessage(`${failurePercent}% of success records detected out of ${totalCount} records in last 1hr.`);
                            }}
                        >
                            Success Count: {allData2.filter(param => param.process_status === 1).length}
                        </button>
                        <button
                            id='button3'
                            type='button'
                            className='p-2 bg-red-200 border-2 rounded-md hover:bg-red-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                            onClick={() => {
                                const failedCount = allData2.filter(param => param.process_status === 0).length;
                                const totalCount = allData2.length;
                                const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                setAllData(allData2.filter(param => param.process_status === 0));
                                setAlertType(failedCount > 0 ? "warning" : "info");
                                setAlertMessage(`${failurePercent}% of failures were detected out of ${totalCount} records in last 1hr.`);
                            }}
                        >
                            Failure Count: {allData2.filter(param => param.process_status === 0).length}
                        </button>
                        <button
                            id='button4'
                            type='button'
                            label='Delayed Response'
                            className='flex gap-2 p-2 bg-red-200 border-2 rounded-md hover:bg-red-300 hover:border-none hover:drop-shadow-lg active:scale-90 duration-200'
                            // onClick={() => setAllData(allData2.filter(param => Number(param.duration) >= 5000))}
                            onClick={() => {
                                const failedCount = allData2.filter(param => Number(param.duration) >= 5000).length;
                                const totalCount = allData2.length;
                                const failurePercent = totalCount > 0 ? ((failedCount / totalCount) * 100).toFixed(2) : 0;

                                setAllData(allData2.filter(param => Number(param.duration) >= 5000));
                                setAlertType(failedCount > 0 ? "warning" : "info");
                                setAlertMessage(`${failurePercent}% of delayed responses detected out of ${totalCount} records in last 1hr.`);
                            }}
                        >
                            <RunningWithErrorsIcon />
                            Delayed Response Count: {allData2.filter(param => Number(param.duration) >= 5000).length}
                        </button>
                    </div>)
                    : ""} */}
                {alertMessage ? <Alert severity={alertType}>{alertMessage}</Alert> : null}
            </div>

            <SingleDateFilter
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
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : allData.length > 0 ? (
                        <MuiDataGrid
                            columns={columns}
                            rows={allData}
                            pageTitle={pageTitle}
                            isRefreshed={handleRefresh}
                            isButtonVisible={1}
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
