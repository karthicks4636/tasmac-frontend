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
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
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
      
        try {
            const controller = new AbortController();
            setAbortController(controller); // Store controller for cancellation
            const signal = controller.signal;

            const params = {};
            console.log("param log before API call:", params);
            const data = await fetchDynamicData(144, params, { signal });
            console.log(`chartdata:`, data);
            if (data.data) {
                setAllData1(data.data[1]);
                setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                //setChartData2(data);
                // setTempData2(data);
                setPageTitle(JSON.parse(data.data[2][0].title)[0].chartTitle);
                setChartType(JSON.parse(data.data[2][0].title)[0].chartType);
            } else if (data.message === "canceled") {
                setError("");
            } else if (data.response && data.status === false) {
                console.error("Application error:", data?.response?.data);
                setError(data?.response?.data);
            } else {
                console.error("Server error:", data.message);
                setError(data.message);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
        };
        
            fetchData();
        
    }, [refreshKey]);

  /*   useEffect(() => {
        // Set the page title when the component mounts or when certain dependencies change
        setPageTitle("MySql Query List");

    }, []); */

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
                  <MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Back "
                    buttonColor="bg-blue-500 hover:bg-blue-400 rounded-md active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/sales/dashboard/help-desk/help-desk-query/")}
                /> 
            </div>
            {/*  <UtilityFilters onFilterChange={handleFilterChange} loading={isLoading} /> */}
       
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? <ErrorMessageBox errorMessage={error} />
                    : allData1.length > 0 ? (
                        <MuiDataGridMysqlCRUD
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
