// pages\dashboard\sales\file-upload\delete-utility.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import DateFilter from '@/shared/filters/dateFilter';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import MultiColorButton from "@/component/multicolorButton";
import DeleteIcon from '@mui/icons-material/Delete';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const SelectableTable = ({ columns = [], data = [], onSelect, loading }) => {
    const [activeTableId, setActiveTableId] = useState(null);

    const handleClick = (uploadDate, tableId, index) => {
        setActiveTableId(index); // Set clicked row's tableId
        onSelect(uploadDate, tableId); // Trigger parent action
    };

    // Reset local tracking once loading finishes
    useEffect(() => {
        if (!loading) {
            setActiveTableId(null);
        }
    }, [loading]);
    
    if (!data.length) return null;

    return (
        <div className="box-body p-2 bg-white rounded-2xl shadow-md overflow-x-auto">
            <table className="table-auto w-full border border-gray-300 rounded-xl overflow-hidden select-none">
                <thead>
                    <tr>
                        <th
                            colSpan={columns.length + 2}
                            className="px-6 py-2 text-center bg-gradient-to-r from-blue-200 to-purple-200 text-lg font-mono font-bold text-gray-800 border-b border-gray-300"
                        >
                            Table: {data[0].tableName}
                        </th>
                    </tr>
                    <tr className="bg-gray-100 text-sm border-b border-gray-300">
                        <th className="px-4 py-2 text-center font-mono font-semibold text-gray-700 border-r border-gray-300">
                            Sr.No.
                        </th>
                        {columns.map((col, index) => (
                            <th
                                key={index}
                                className="px-4 py-2 text-center font-semibold text-gray-700 border-r border-gray-300 last:border-r-0"
                            >
                                {col.title}
                            </th>
                        ))}
                        <th className="px-4 py-2 text-center font-semibold text-gray-700">
                            Action
                        </th>
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {data.map((row, rowIndex) => (
                        <tr
                            key={rowIndex}
                            className={`transition-colors duration-150 ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                                } hover:bg-blue-50 border-b border-gray-200`}
                        >
                            <td className="px-4 py-2 text-center text-gray-700 font-medium border-r border-gray-200">
                                {rowIndex + 1}
                            </td>
                            {columns.map((col, colIndex) => (
                                <td
                                    key={colIndex}
                                    className="px-4 py-2 text-gray-800 border-r border-gray-200 last:border-r-0"
                                >
                                    {row[col.field]}
                                </td>
                            ))}
                            <td className="px-4 py-2 flex justify-center items-center">
                                <MultiColorButton
                                    label="Delete"
                                    buttonColor="bg-red-500 hover:bg-red-600 min-w-28 px-4 py-2 text-sm rounded-md transition-all duration-200 ease-in-out"
                                    onClick={() => handleClick(row.uploadDate, row.tableId, rowIndex)}
                                    loading={loading && activeTableId === rowIndex} // ✅ Only show spinner for the clicked one
                                    icon={<DeleteIcon />}
                                />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const ReportPage = () => {
    const router = useRouter();
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [allData3, setAllData3] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [columns, setColumns] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [abortController, setAbortController] = useState(null); // State to store AbortController
    const [showTables, setShowTables] = useState({
        rv_shop_daily_sales: true,
        daily_district_wise_sales: false,
        fl2_fl3_daily_sales: false
    }); // State to store AbortController
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarState, setSnackbarState] = useState('');

    useEffect(() => {
        // checkAndHandleSession();

        const fetchData = async () => {
            setIsLoading(true);
            setAllData1([]);
            setAllData2([]);
            setAllData3([]);
            setColumns([]);
            setError("");
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;

                const params = {
                    p_startDate: startDate,
                    p_endDate: endDate,
                };
                console.log(`params for API 185:`, params);
                const data = await fetchDynamicData(185, params, { signal });
                console.log(`fetch data for API 185 :`, data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setAllData2(data.data[2]);
                    setAllData3(data.data[3]);
                    setColumns(JSON.parse(data.data[0][0].reportHeaders));
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error(error);
                setError("Failed to fetch data:", error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (startDate !== null && startDate !== undefined &&
            endDate !== null && endDate !== undefined
        ) {
            fetchData();
        }
    }, [refreshKey, startDate, endDate]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading(false); // Reset loading state
        }
        setRefreshKey(prevKey => prevKey + 1); // Keep the refreshKey unchanged
    };

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate || endDate !== value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
        } else {
            handleRefresh();
        }
    };

    const handleSelect = async (uploadDate, tableId) => {
        setIsLoading2(true);
        console.log("Selected row:", { uploadDate, tableId });
        // You can add any action here, like setting state, API call, etc.

        // Format date from dd/mm/yyyy to yyyy-mm-dd
        const [day, month, year] = uploadDate.split('/');
        const formattedDate = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        try {
            const selectedParam = {
                tableId: Number(tableId),
                p_date: formattedDate
            };
            console.log("param log before API call:", selectedParam);

            const data = await fetchDynamicData(186, selectedParam);
            console.log("Success API call for 186:", data);

            if (data.data) {
                setSnackbarState("success");
                setSnackbarOpen(true);
                setSnackbarMessage(data.data[0].message.toString());
                setError("");
            } else if (data.response) {
                console.error("Application error:", data?.response?.data);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(data?.response?.data.message.toString());
            } else if (data?.message && data.status === false) {
                console.error("Server error:", data.message);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(JSON.stringify(data?.message));
            }
        }
        catch (error) {
            console.error("Error Updating data using API:", error);
        }
        finally {
            setIsLoading2(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
        // setIsLoading2(false);
    };

    return (
        <div className='relative pb-8'>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarState} variant="filled" sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
            <Seo title={"Old RV Sales Internal Upload Records"} />
            <PageHeader
                currentpage={"Internal Upload Records"}
                activepage="Old RV Sales"
                mainpage={"Internal Upload Records"}
            />

            <DateFilter
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div
                    className="box-header flex flex-wrap items-center justify-between w-full gap-y-2"
                >
                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                        <div className='flex gap-2 items-center'>
                            {isLoading ? 'Loading...' : "Internal Upload Records"}
                        </div>
                    </h5>
                    <div className="flex items-center gap-2">
                        {Object.keys(showTables).map((key, index) => (
                            <MultiColorButton
                                key={index}
                                label={key.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase())}
                                buttonColor={`rounded-md ${showTables[key] ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95"}`}
                                onClick={() => {
                                    setShowTables(() => {
                                        const updatedState = {};
                                        for (const k of Object.keys(showTables)) {
                                            updatedState[k] = k === key;
                                        }
                                        return updatedState;
                                    });
                                }}
                            />
                        ))}
                    </div>
                </div>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : (<div className='p-0'>
                        {showTables.rv_shop_daily_sales === true ?
                            allData1.length > 0 ? (
                                <SelectableTable
                                    columns={columns}
                                    data={allData1}
                                    onSelect={handleSelect}
                                    loading={isLoading2}
                                />
                            ) : <div className="box-body">No data found</div> : null}

                        {showTables.daily_district_wise_sales ?
                            allData2.length > 0 ? (
                                <SelectableTable
                                    columns={columns}
                                    data={allData2}
                                    onSelect={handleSelect}
                                    loading={isLoading2}
                                />
                            ) : <div className="box-body">No data found</div> : null}

                        {showTables.fl2_fl3_daily_sales ?
                            allData3.length > 0 ? (
                                <SelectableTable
                                    columns={columns}
                                    data={allData3}
                                    onSelect={handleSelect}
                                    loading={isLoading2}
                                />
                            ) : <div className="box-body">No data found</div> : null}

                    </div>
                    )}
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
