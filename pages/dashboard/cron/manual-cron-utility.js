// pages\dashboard\cron\manual-cron-utility.js
import React, { useEffect, useState, useRef, useMemo } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import MultiColorButton from "@/component/multicolorButton";
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import SyncIcon from '@mui/icons-material/Sync';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import axios from 'axios';
import { TablePagination, Pagination } from '@mui/material';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';

const SelectableTable = ({ columns = [], data = [], onSelect, loading }) => {
    const [activeTableId, setActiveTableId] = useState(null);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [activeFilter, setActiveFilter] = useState({ field: '', value: '' });

    const handleClick = (cronId, link, hasParam, params, index) => {
        if (hasParam) {
            const paramList = params.split(",");
        }
        setActiveTableId(cronId);
        onSelect({ link, cronId });
    };

    useEffect(() => {
        if (!loading) {
            setActiveTableId(null);
        }
    }, [loading]);

    useEffect(() => {
        // Reset to first page when filter changes or data changes
        setPaginationModel(prev => ({ ...prev, page: 0 }));
    }, [activeFilter, data]);

    const handleChangePage = (event, newPage) => {
        setPaginationModel((prev) => ({ ...prev, page: newPage }));
    };

    const handleChangeRowsPerPage = (event) => {
        setPaginationModel({ page: 0, pageSize: parseInt(event.target.value, 10) });
    };

    const handleFilterSelection = (field, value) => {
        setActiveFilter({ field, value });
    };

    const filteredData = useMemo(() => {
        if (!activeFilter.field || !activeFilter.value) return data;
        return data.filter(row => row[activeFilter.field] === activeFilter.value.value);
    }, [data, activeFilter]);

    const start = paginationModel.page * paginationModel.pageSize;
    const end = start + paginationModel.pageSize;
    const paginatedData = filteredData.slice(start, end);

    const groupedColumns = columns.reduce((groups, col) => {
        if (!groups[col.group]) {
            groups[col.group] = [];
        }
        groups[col.group].push(col);
        return groups;
    }, {});

    const uniqueValuesByColumn = useMemo(() => {
        const map = {};
        columns.forEach(col => {
            map[col.field] = [...new Set(data.map(row => row[col.field]))]
                .filter(Boolean)
                .map(v => ({ value: v }));
        });
        return map;
    }, [data, columns]);

    if (!data.length) return null;

    return (
        <div className=" p-2 bg-white rounded-md shadow-md overflow-x-auto overflow-y-visible">
            <table className="table-auto w-full border border-gray-300 rounded-xl select-none">
                <thead>
                    <tr className="bg-indigo-300 text-sm border-b border-gray-300">
                        <th className="px-4 py-2 text-center font-mono font-semibold text-gray-800 border-r border-gray-300"></th>
                        {Object.keys(groupedColumns).map((group, groupIndex) => (
                            <th
                                key={groupIndex}
                                colSpan={groupedColumns[group].length}
                                className="px-4 py-2 text-center font-semibold text-gray-800 border-r border-gray-300"
                            >
                                {group}
                            </th>
                        ))}
                    </tr>
                    <tr className="bg-indigo-300 text-sm border-b border-gray-300">
                        <th className="px-4 py-2 text-center font-mono font-semibold text-gray-800 border-r border-gray-300">
                            Sr.No.
                        </th>
                        {columns.map((col, index) => (
                            <th
                                key={index}
                                className="px-4 py-2 text-center font-semibold text-gray-800 border-r border-gray-300 last:border-r-0"
                            >
                                {col.title}
                            </th>
                        ))}
                    </tr>
                    <tr className="bg-gray-50 text-sm border-b border-gray-300">
                        <th className="px-4 py-2 text-center font-semibold border-r">
                            <MultiColorButton
                                label="Filter"
                                buttonColor="bg-blue-500 hover:bg-blue-600 px-4 py-2 text-sm rounded-md transition-all duration-200 ease-in-out active:scale-90"
                                onClick={() => setActiveFilter({ field: '', value: '' })}
                                tooltip={"Click to reset filter"}
                            />
                        </th>
                        {columns.map((col, idx) => (
                            <th key={idx} className="px-4 py-2 text-center border-r">
                                <GenericDropdown
                                    key={`${col.field}-${activeFilter.field === '' ? 'reset' : activeFilter.field === col.field ? 'selected' : 'default'}`}
                                    classProp="w-36 z-20"
                                    data={uniqueValuesByColumn[col.field] || []}
                                    valueKey="value"
                                    labelKey="value"
                                    placeholder={`${col.title}`}
                                    value={activeFilter.field === col.field ? activeFilter.value : ''}
                                    onSelectionChange={(val) => handleFilterSelection(col.field, val)}
                                />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody className="text-sm">
                    {paginatedData.map((row, rowIndex) => (
                        <tr
                            key={rowIndex}
                            className={`transition-colors duration-150 hover:drop-shadow-lg ${rowIndex % 2 === 0 ? 'bg-white' : 'bg-gray-50'
                                } hover:bg-blue-50 border-b border-gray-200`}
                        >
                            <td className="px-4 py-2 text-center text-gray-700 font-medium border-r border-gray-200 active:border-4 active:border-blue-400">
                                {start + rowIndex + 1}
                            </td>
                            {columns.map((col, colIndex) => (
                                col.field === "manualSync" ?
                                    row[col.field] === 'Manual' ? (
                                        <td key={colIndex} className="px-4 py-2 flex justify-center items-center">
                                            <MultiColorButton
                                                label="Manual Sync"
                                                buttonColor="bg-blue-500 hover:bg-blue-600 min-w-28 px-4 py-2 text-sm rounded-md transition-all duration-200 ease-in-out"
                                                onClick={() => handleClick(row.cronId, row.link, row.hasParam, row.params, rowIndex)}
                                                loading={loading && activeTableId === row.cronId}
                                                icon={<SyncAltIcon />}
                                                tooltip={row.link}
                                            />
                                        </td>
                                    ) : (<td key={colIndex} className="px-4 py-2 flex justify-center items-center">-</td>)
                                    : (
                                        <td
                                            key={colIndex}
                                            className="px-4 py-2 text-gray-800 border-r border-gray-200 last:border-r-0 active:border-4 active:border-blue-400"
                                        >
                                            {row[col.field] || "-"}
                                        </td>
                                    )
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="mt-2 px-3 rounded-md flex flex-row justify-end items-center shadow-md bg-indigo-300">
                <TablePagination
                    component="div"
                    count={filteredData.length}  // Use filteredData.length instead of data.length
                    page={paginationModel.page}
                    onPageChange={handleChangePage}
                    rowsPerPage={paginationModel.pageSize}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                />

                <Pagination
                    count={Math.ceil(filteredData.length / paginationModel.pageSize)}  // Use filteredData.length
                    page={paginationModel.page + 1}
                    onChange={(e, value) =>
                        setPaginationModel((prev) => ({ ...prev, page: value - 1 }))
                    }
                    sx={{
                        '& .MuiPaginationItem-root': {
                            color: 'black',
                            borderColor: 'violet',
                            backgroundColor: 'oklch(98.5% 0.002 247.839)',
                            boxShadow: 'rgba(0, 0, 0, 0.2) 0px 2px 4px',
                        },
                        '& .Mui-selected': {
                            backgroundColor: 'oklch(54.6% 0.245 262.881) !important',
                            color: 'white',
                        },
                        '& .Mui-selected:hover': {
                            backgroundColor: 'oklch(62.3% 0.214 259.815)',
                        }
                    }}
                />
            </div>
        </div>
    );
};

const ReportPage = () => {
    const router = useRouter();
    const [allData, setAllData] = useState([]);
    const [tempData, setTempData] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [columns, setColumns] = useState([]);
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [abortController, setAbortController] = useState(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarState, setSnackbarState] = useState('');
    const [showManualList, setShowManualList] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setAllData([]);
            setColumns([]);
            setError("");
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;

                const data = await fetchDynamicData(187);
                console.log(`fetch data for API 187 :`, data);
                if (data.data) {
                    setAllData(data.data[1]);
                    if (showManualList) {
                        setAllData(data.data[1].filter(item => item.manualSync === 'Manual'));
                    } else {
                        setAllData(data.data[1]);
                    }
                    setTempData(data.data[1]);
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
        fetchData();
    }, [refreshKey]);

    const handleRefresh = () => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    function getFormattedDateTime() {
        const options = {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
        };

        const formatter = new Intl.DateTimeFormat("en-GB", options);
        const parts = formatter.formatToParts(new Date());

        const dateParts = {};
        parts.forEach(({ type, value }) => {
            dateParts[type] = value;
        });

        return `${dateParts.year}-${dateParts.month}-${dateParts.day} ${dateParts.hour}:${dateParts.minute}:${dateParts.second}`;
    };

    const axiosInstance = axios.create({
        timeout: 5 * 60 * 1000,
    });

    const handleSelect = async (values) => {
        setIsLoading2(true);
        console.log("Selected row:", { link: values.link, cronId: values.cronId });
        const startTime = getFormattedDateTime();
        try {
            const response = await axiosInstance.get(values.link);
            console.log("API Response:", response.data);
            if (response.data.message && response.data.status === true) {
                setSnackbarState("success");
                setSnackbarOpen(true);
                setSnackbarMessage(response.data.data[0].message.toString());
                const endTime = getFormattedDateTime();
                const params = {
                    p_cronId: values.cronId,
                    p_startTime: startTime,
                    p_endTime: endTime,
                    p_status: "Success",
                };
                await fetchDynamicData(188, params)
                    .catch(error => console.error("Success Status Update Error:", error));
            } else if (response.data.message && response.data.status === false) {
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(response.data.message || "Error occurred while executing the cron job.");
                const endTime = getFormattedDateTime();
                const params = {
                    p_cronId: values.cronId,
                    p_startTime: startTime,
                    p_endTime: endTime,
                    p_status: "Failure",
                };
                await fetchDynamicData(188, params)
                    .catch(error => console.error("Failure Status Update Error:", error));
            }

        } catch (error) {
            console.error("API Call Error:", error);
            setSnackbarState("error");
            setSnackbarOpen(true);
            setSnackbarMessage(error.message.toString() || "Error occurred while executing the cron job.");
            const endTime = getFormattedDateTime();
            const params = {
                p_cronId: values.cronId,
                p_startTime: startTime,
                p_endTime: endTime,
                p_status: "Failure",
            };
            await fetchDynamicData(188, params)
                .catch(error => console.error("Failure Status Update Error:", error));
        } finally {
            setIsLoading2(false);
            handleRefresh();
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const toggleManualList = () => {
        setShowManualList(prev => !prev);
        if (!showManualList) {
            setAllData(tempData.filter(item => item.manualSync === 'Manual'));
        } else {
            setAllData(tempData);
        }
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
            <Seo title={"Cron Jobs: Manual Cron Sync"} />
            <PageHeader
                currentpage={"Manual Cron Sync"}
                activepage="Cron Jobs"
                mainpage={"Manual Cron Sync"}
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
                            {isLoading ? 'Loading...' : "Manual Cron Sync"}
                        </div>
                    </h5>
                    <div className="flex items-center gap-2 flex-wrap">
                        <MultiColorButton
                            label={showManualList ? `Show All: ${tempData.length}` : `Show Manual: ${allData.filter(item => item.manualSync === 'Manual').length}`}
                            buttonColor="bg-blue-500 hover:bg-blue-600 min-w-28 px-4 py-2 text-sm font-bold rounded-md transition-all duration-200 ease-in-out"
                            onClick={toggleManualList}
                            tooltip={showManualList ? "Show All Cron Jobs" : "Show Manual Sync Jobs Only"}
                            disabled={isLoading || isLoading2 || allData.length === 0}
                        />
                        <MultiColorButton
                            label={""}
                            buttonColor="bg-white hover:bg-gray-100 text-gray-700 min-w-10 pl-2 pr-0 py-2 text-sm font-bold rounded-full transition-all duration-200 ease-in-out"
                            onClick={handleRefresh}
                            icon={<SyncIcon />}
                            tooltip={"Refresh List"}
                            disabled={isLoading || isLoading2}
                        />
                    </div>
                </div>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : (<div className='p-0'>
                        {allData.length > 0 ? (
                            <SelectableTable
                                columns={columns}
                                data={allData}
                                onSelect={handleSelect}
                                loading={isLoading2}
                            />
                        ) : <div className="box-body">No data found</div>}
                    </div>
                    )}
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
