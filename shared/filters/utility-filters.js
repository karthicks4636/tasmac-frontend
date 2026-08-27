import React, { useState, useEffect } from "react";
import TextField from '@mui/material/TextField';
import MultiColorButton from "@/component/multicolorButton";
import Alert from '@mui/material/Alert';
import GenericDropdown from "@/component/generic-dropdown/generic-dropdown";
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import ErrorMessageBox from "@/component/error-handling/errorMessageBox";
import MuiDataGrid from "@/component/muiDataGrid/muiDataGrid";
import fetchDynamicData from "../fetch-apis/fetch-dynamic-api/fetchDynamicData";
import Loader from "../layout-components/loader/loader";
import MuiDataGridMysqlCRUD from "@/component/muiDataGrid/muiDataGrid-MysqlCRUD";
import { useRouter } from "next/router";

const UtilityFilters = ({ onFilterChange, loading }) => {
    // State for query and server name
    const router = useRouter(); 
    const [query, setQuery] = useState("");
    const [serverName, setServerName] = useState(null);
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [chartData, setChartData] = useState({});
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0);
    const [error, setError] = useState(null); // State to manage the error message
    // State for dialog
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
        debugger;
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
                setChartData(data);
                setTempData(data);
                setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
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

    useEffect(() => {
        // Check if all required fields are filled to enable the submit button
        setIsSubmitDisabled(!query || !serverName);
    }, [query, serverName]);

    const handleQueryChange = (event) => {
        setQuery(event.target.value);
    };

    const handleServerChange = (selectedOption) => {
        setServerName(selectedOption);
    };

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleSubmit = () => {
        onFilterChange({
            dbName: "tasmac_tnt",
            query,
            serverName: serverName.value,
        });
    };

    const handleDialogClose = () => {
        setOpenDialog(false);
        setQueryTitle("");
        setReportName("");
    };

    const handleSave = () => {
        router.push(`/dashboard/sales/dashboard/help-desk/help-desk-query-list/`);

        // Open the dialog to save the query title and report name
       // setOpenDialog(true);
    };

    const handleShowQueryList = async () => {
        router.push(`/dashboard/sales/dashboard/help-desk/help-desk-query-list/`);
       // await fetchData(); // Fetch data when opening the dialog
        //setOpenQueryListDialog(true); // Open the query list dialog
    };

    const handleQueryListClose = () => {
        setOpenQueryListDialog(false);
    };

    return (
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
                            value={query}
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
                        loading={loading}
                    />
                   {/*  <MultiColorButton
                        id="buttonSave"
                        label=" Save "
                        buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                        onClick={handleSave}
                        loading={loading}
                    /> */}
                   {/*  <MultiColorButton
                        id="buttonShowQueryList"
                        label=" Show Query List "
                        buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                        onClick={handleShowQueryList}
                        //loading={loading}
                    /> */}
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
                        loading={loading}
                    />
                </DialogActions>
            </Dialog>

            {/* <div className="box"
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
 */}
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
    );
};

export default UtilityFilters;