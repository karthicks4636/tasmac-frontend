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
import UtilityFilters from '@/shared/filters/utility-filters';
import FetchDashboardMySqlQueryData from '@/shared/fetch-apis/dashboard-get-mySql-query-data';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import { Alert, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import MuiDataGridMysqlCRUD from '@/component/muiDataGrid/muiDataGrid-MysqlCRUD';

const ReportPage = () => {
    const router = useRouter();
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [chartType, setChartType] = useState("");
    const [chartType2, setChartType2] = useState("");
    const [tempData, setTempData] = useState({});
    const [error, setError] = useState(null); // State to manage the error message
    //const [isLoading, setIsLoading] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error2, setError2] = useState(null); // State to manage the error message
    const [serverName, setServerName] = useState(null);
    const [dbName, setDbName] = useState(null);
    const [queryString, setQueryString] = useState(null);
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [openQueryListDialog, setOpenQueryListDialog] = useState(false); // New state for query list dialog
    const [queryTitle, setQueryTitle] = useState("");
    const [reportName, setReportName] = useState("");
    const [abortController, setAbortController] = useState(null); // State to store AbortController
    // Sample server options for the dropdown
    const serverOptions = [
        { value: 'scm', label: 'scm' },
        { value: 'tnt', label: 'depot' },
        { value: 'rvshop', label: 'rvshop' },
        { value: 'supplier', label: 'supplier' },
    ];

    const fetchData = async () => {
        setIsLoading(true);
         try {
            const controller = new AbortController();
            setAbortController(controller); // Store controller for cancellation
            const signal = controller.signal;

            const params = {};
            console.log("param log before API call:", params);
            const data = await fetchDynamicData(144, params, { signal });
            console.log(`chartdata:`, data);
            if (data.data) {
                setAllData2(data.data[1]);
                setColumns2(JSON.parse(data.data[0][0].reportHeaders));
                //setChartData2(data);
                // setTempData2(data);
                setPageTitle2(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setChartType2(JSON.parse(data.data[4][0].title)[0].chartType);
            } else if (data.message === "canceled") {
                setError2("");
            } else if (data.response && data.status === false) {
                console.error("Application error:", data?.response?.data);
                setError2(data?.response?.data);
            } else {
                console.error("Server error:", data.message);
                setError2(data.message);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        // Check if all required fields are filled to enable the submit button
        setIsSubmitDisabled(!queryString || !serverName);
    }, [queryString, serverName]);

    const handleQueryChange = (event) => {
     
        setQueryString(event.target.value);
    };

    const handleServerChange = (selectedOption) => {
     
        setServerName(selectedOption.value);
        setDbName("tasmac_tnt");
    };

    const handleSubmit = (value) => {
      
        if (serverName !== value.serverName || dbName !== value.dbName || queryString !== value.query) {
            setServerName(value.serverName);
            setDbName("tasmac_tnt");
            setQueryString(value.query);
            // setFilterReset(prevKey => prevKey + 1);
        }
    };

    const handleDialogClose = () => {
        setOpenDialog(false);
        setQueryTitle("");
        setReportName("");
    };

    const handleSave = () => {
        // Open the dialog to save the query title and report name
        setOpenDialog(true);
    };

    const handleShowQueryList = async () => {
        await fetchData(); // Fetch data when opening the dialog
        //setOpenQueryListDialog(true); // Open the query list dialog
    };

    const handleQueryListClose = () => {
        setOpenQueryListDialog(false);
    };

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const params = {
                    serverName: serverName,
                    dbName: dbName,
                    queryString: queryString,
                };
                const data = await FetchDashboardMySqlQueryData(params);
                console.log("chartdata:", data);
                if (data.data) {
                    setAllData1(data.data);
                    const columnKeys = Object.keys(data.data[0]);
                    const formattedColumns = columnKeys.map((key) => ({
                        field: key,
                        title: key // Use the mapping or default to the key itself
                    }));
                    console.log("formatted columns:", formattedColumns);
                    // Set the formatted columns
                    setColumns1(formattedColumns);
                    // setChartData(data);
                    // setTempData(data);
                    // setPageTitle(" MySql Query Execution Utility");
                    // setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                    setIsClient(true);
                    setError("");
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data.message && data.status === false) {
                    console.error("Application error:", data?.message);
                    setError(data?.message);
                }
                else {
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
        if (serverName && queryString) {
            fetchData();
        }
    }, [refreshKey, serverName, dbName, queryString]);

    useEffect(() => {
        // Set the page title when the component mounts or when certain dependencies change
        setPageTitle("MySql Query Execution Utility");

    }, []);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {

        if (serverName !== value.serverName || dbName !== value.dbName || queryString !== value.query) {
            setServerName(value.serverName);
            setDbName(value.dbName);
            setQueryString(value.query);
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
                {/*  <MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Back to Dashboard"
                    buttonColor="bg-blue-500 hover:bg-blue-400 rounded-md active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/dashboard/welcome/dashboard/")}
                /> */}
            </div>
            {/*  <UtilityFilters onFilterChange={handleFilterChange} loading={isLoading} /> */}
            <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
                <div className="flex justify-between items-center box-header gap-2" style={{ border: "none", flexWrap: "wrap" }}>
                    <div className="flex flex-wrap justify-between items-center gap-y-2">
                        <div className="flex flex-wrap items-center">
                            <div className="p-2 w-50 flex justify-end">
                                <h5 className="font-bold select-none">Server Name:</h5>
                            </div>
                            <div className="flex-1 min-w-50 mr-2">
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={serverOptions}
                                    valueKey="value"
                                    labelKey="label"
                                    placeholder="--Select Server--"
                                    onSelectionChange={handleServerChange}
                                />
                            </div>
                        </div>
                    </div>

                    {/* New Row for Query */}
                    <div className="flex flex-wrap items-center gap-y-2 mt-4 w-full">
                        <div className="p-2 w-50 flex justify-end">
                            <h5 className="font-bold select-none">MySql Query:</h5>
                        </div>
                        <div className="flex-1 min-w-50 mr-2">
                            <TextField
                                id="query"
                                label=" Query "
                                value={queryString}
                                onChange={handleQueryChange}
                                className="border rounded px-2 py-1"
                                placeholder=" Enter your query "
                                multiline
                                rows={5}
                                style={{ width: '900px' }}
                            />
                        </div>
                    </div>

                    <div className="flex justify-end mt-2 gap-4">
                        <MultiColorButton
                            id="buttonSubmit"
                            label=" Execute Query "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleSubmit}
                            disabled={isSubmitDisabled}
                            loading={isLoading}
                        />
                        <MultiColorButton
                            id="buttonSave"
                            label=" Save "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleSave}
                        // loading={loading}
                        />
                        <MultiColorButton
                            id="buttonShowQueryList"
                            label=" Show Query List "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleShowQueryList}
                        //  loading={loading}
                        />
                    </div>
                </div>
                {errorMessage && (
                    <div className="select-none">
                        <Alert severity="error">{errorMessage}</Alert>
                    </div>
                )}
                {/* Dialog for Query Title and Report Name */}
                <Dialog open={openDialog} onClose={handleDialogClose}
                    PaperProps={{
                        style: {
                            width: '600px', // Set the width of the dialog
                            maxWidth: '80%', // Optional: Set a max width
                        },
                    }}
                >
                    <DialogTitle sx={{ backgroundColor: ' #1E90FF', color: 'white' }}>
                        Save Query
                    </DialogTitle>
                    <DialogContent>
                        <div className="flex flex-col">
                            <div className="flex flex-wrap items-center mt-4 mb-4">
                                <div className="p-2 w-50 flex justify-end">
                                    <h5 className="font-bold select-none">Report Name:</h5>
                                </div>
                                <div className="flex-1 min-w-100 mr-2">
                                    <TextField
                                        id="report-name"
                                        label=" Report Name"
                                        value={reportName}
                                        onChange={(e) => setReportName(e.target.value)}
                                        className="border rounded px-2 py-1"
                                        placeholder=" Enter Report Name"
                                    />
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center mt-4 mb-4">
                                <div className="p-2 w-50 flex justify-end">
                                    <h5 className="font-bold select-none">Query Title:</h5>
                                </div>
                                <div className="flex-1 min-w-100 mr-2">
                                    <TextField
                                        id="query-title"
                                        label=" Query Title"
                                        value={queryTitle}
                                        onChange={(e) => setQueryTitle(e.target.value)}
                                        className="border rounded px-2 py-1"
                                        placeholder=" Enter Query Title "
                                    />
                                </div>
                            </div>
                        </div>
                    </DialogContent>
                    <DialogActions>
                        <MultiColorButton
                            id="buttonCancel"
                            label=" Cancel "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleDialogClose}
                        />
                        <MultiColorButton
                            id="buttonSave"
                            label=" Save "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleSave}
                        //loading={loading}
                        />
                    </DialogActions>
                </Dialog>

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
                        <MuiDataGridMysqlCRUD
                            columns={columns2}
                            rows={allData2}
                            pageTitle={pageTitle2}
                            isRefreshed={handleRefresh}
                        // onSearch={chartData?.data && chartData?.data[3]}
                        />
                    ) : (
                        <div className="box-body select-none">No data found</div>
                    )}
                </div>

                {/*  {/* Dialog for Query List */}
                {/*  <Dialog open={openQueryListDialog} onClose={handleQueryListClose}
                PaperProps={{
                    style: {
                        width: '80%', // Set the width of the dialog
                        maxWidth: '1000px', // Optional: Set a max width
                    },
                }}
            >
                <DialogTitle sx={{ backgroundColor: 'rgb(45, 124, 243)', color: 'white' }}>Query List</DialogTitle>
                <DialogContent>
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
                            <MuiDataGridMysqlCRUD
                                columns={columns1}
                                rows={allData1}
                                pageTitle={pageTitle}
                                isRefreshed={handleRefresh}
                            // onSearch={chartData?.data && chartData?.data[3]}
                            />
                        ) : (
                            <div className="box-body select-none">No data found</div>
                        )}
                    </div>
                </DialogContent>
                <DialogActions>
                       <Button onClick={handleQueryListClose} color="primary">
                        Close
                    </Button> 
                </DialogActions>
            </Dialog>  */}
            </div>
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
ReportPage.layout = "Contentlayout";
export default ReportPage;
