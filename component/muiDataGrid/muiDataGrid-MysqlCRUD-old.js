import React, { useEffect, useState } from 'react';
import { DataGrid, useGridApiRef, GridToolbarContainer, GridToolbarColumnsButton, GridToolbarFilterButton, GridToolbarDensitySelector } from '@mui/x-data-grid';
import { exportToExcel } from "@/component/exportToFile/exportToExcel";
import { exportToPDF } from "@/component/exportToFile/exportToPdf";
import { exportToPDFLandscape } from '@/component/exportToFile/exportToPdf-landscape';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import SearchData from "@/component/searchFunction";
import MultiColorButton from "@/component/multicolorButton";
import Button from "@mui/material/Button";
import RefreshIcon from '@mui/icons-material/Refresh';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import FetchDashboardMySqlQueryData from '@/shared/fetch-apis/dashboard-get-mySql-query-data';
import Loader from '@/shared/layout-components/loader/loader';
import MuiDataGrid from './muiDataGrid-export';
import ErrorMessageBox from '../error-handling/errorMessageBox';
import MuiDataGridViewFirstCol from './muiDataGridFirstView';

let globalVariableName = "";

const CustomToolbar = ({ onRefresh }) => {
    return (
        <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            <Button onClick={onRefresh} startIcon={<RefreshIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                REFRESH
            </Button>
        </GridToolbarContainer>
    );
};

const MuiDataGridMysqlCRUD = ({ columns, rows, pageTitle, isRefreshed }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [resizeCount, setResizeCount] = useState(0);
    const [selectedRow, setSelectedRow] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [fetchedData, setFetchedData] = useState([]); // State for fetched data
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null); // State to manage the error message
    const [variableName, setVariableName] = useState("");

    useEffect(() => {
        const handleResize = () => {
            setResizeCount((prev) => prev + 1);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    const autosizeColumns = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns();
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            autosizeColumns();
        }, 100);

        return () => clearTimeout(timeoutId);
    }, [resizeCount, columns, rows]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const filteredData = SearchData(rows, searchQuery);

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns();
    };

    const handleViewClick = (rowData) => {

        setSelectedRow(rowData);
        const queryDetails = rowData.queryDetails; // e.g., "SELECT * FROM tasmac_tnt.depot_outward_cases WHERE `IndentId` = var_IndentId"

        // Use a regex to find the variable name starting with 'var_' and ending at the next space
        const match = queryDetails.match(/(var_\w+)/); // This regex captures 'var_' followed by word characters

        if (match) {
            setVariableName(match[0]); // This will be 'var_IndentId'
            //console.log(variableName); // Output the variable name
            // You can now use setVariableName as needed
        }
        setOpenModal(true);
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        setFetchedData([]); // Clear fetched data when closing the modal
        setError("");
    };

    const handleInputChange = (key, value) => {
        // Update the selectedRow state with the new value for the specific key

        setSelectedRow((prevRow) => ({
            ...prevRow,
            [key]: value,
        }));

    };

    const handleExecute = async () => {

        if (selectedRow) {
            setAllData1([]);
            setIsLoading(true);
            const params = {
                serverName: selectedRow.serverName, // Assuming serverName is part of selectedRow
                dbName: selectedRow.dbName,
                queryString: selectedRow.queryDetails,
            };

            try {
                const data = await FetchDashboardMySqlQueryData(params);
                if (data.status === true) {
                    if (data.data.length === 0) {
                        console.error("No data returned from the API");
                        setError(data.message);
                        setOpenModal(true);
                    } else {
                        // setTempData(data);
                        setAllData1(data.data);
                        const columnKeys = Object.keys(data.data[0]);
                        const formattedColumns = columnKeys.map((key) => ({
                            field: key,
                            title: key // Use the mapping or default to the key itself
                        }));
                        console.log("formatted columns:", formattedColumns);
                        // Set the formatted columns
                        setColumns1(formattedColumns);
                        setOpenModal(false);
                        // setChartData(data);
                        // setTempData(data);
                        // setPageTitle(" MySql Query Execution Utility");
                        // setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                        // setIsClient(true);
                    }
                }
                else {
                    console.error("No data returned from the API");
                    setError(data.message);
                    setOpenModal(true);
                }
            } catch (error) {
                console.error("Error fetching data:", error);
                setError("Error fetching data:", error);
                setOpenModal(true);

            } finally {
                setIsLoading(false);
            }
        }

    };

    return (
        <div className="box-body">
            {/* DataGrid to display fetched data */}
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : allData1.length > 0 ? (
                    <MuiDataGridViewFirstCol
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                    // onSearch={chartData?.data && chartData?.data[3]}
                    />
                ) : (
                    null)}
            </div>

            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">

                <div className="flex gap-4 flex-1 flex-wrap">
                    {/* <MultiColorButton
                        className="flex -2"
                        disabled={filteredData?.length ? false : true}
                        id="pdfSubmit"
                        label="Export to PDF"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => columns?.length > 4 ? exportToPDFLandscape(columns, filteredData, pageTitle || "Pdf report") : exportToPDF(columns, rows, pageTitle)} />
                    <MultiColorButton
                        className="flex-2"
                        disabled={filteredData?.length ? false : true}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => exportToExcel(columns, rows, pageTitle)} /> */}
                </div>
                <div className="flex-3">
                    <KeywordSearchBox
                        type="text"
                        id="keywordsearch"
                        name="keywordsearch"
                        className='w-full h-8'
                        placeholder="Keyword Search"
                        value={searchQuery}
                        onChange={handleSearchChange}
                    />
                </div>
                <ToastContainer position="top-center" autoClose={3000} />
            </div>
            <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto ">

                <DataGrid
                    key={JSON.stringify(columns)}
                    apiRef={apiRef}
                    rows={filteredData && filteredData.map((row, index) => ({
                        id: index + 1,
                        sno: index + 1,
                        ...row
                    }))}
                    columns={[{
                        field: 'sno',
                        headerName: 'SNo',
                        width: 100,
                        align: 'center',
                        headerClassName: 'super-app-theme--header',
                    },
                    ...columns.map((col) => ({
                        field: col.field, headerName: col.title, type: col.type || 'string', headerClassName: 'super-app-theme--header',
                        filterable: true,
                    })),
                    {
                        field: 'view',
                        headerName: 'View Details',
                        width: 100,
                        headerClassName: 'super-app-theme--header',
                        renderCell: (params) => (
                            <Button
                                variant="contained"
                                color="primary"
                                onClick={() => handleViewClick(params.row)}
                                size="small" // Set the size to small
                                sx={{
                                    padding: '4px 8px', // Adjust padding for a smaller appearance
                                    marginTop: '4px', // Add top margin
                                    marginBottom: '4px' // Add bottom margin
                                }}
                            >
                                Execute
                            </Button>
                        ),
                    }
                    ]}
                    autosizeOnMount
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 10, page: 0 },
                        },
                        density: "compact"
                    }}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    paginationMode="client"
                    autoHeight
                    slots={{
                        toolbar: () => <CustomToolbar onRefresh={handleRefresh} />,
                    }}
                    sx={{
                        boxShadow: 2,
                        border: 0,
                        '& .super-app-theme--header': {
                            backgroundColor: 'rgba(4, 21 ,243, 0.21)',
                            fontStyle: 'bold',
                            fontWeight: 'bold !important',
                        },
                        '& .MuiDataGrid-row': {
                            transition: 'transform 0.3s, box-shadow 0.3s',
                        },
                        '& .MuiDataGrid-row:hover': {
                            transform: 'scale(1.01)',
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
                            zIndex: 1,
                            border: 'none'
                        },
                    }}
                />
            </div>

            {/* Modal to View Row Details */}
            {selectedRow && (
                <Dialog open={openModal} onClose={handleCloseModal}
                    PaperProps={{
                        style: {
                            width: '1000px',
                            maxWidth: '90%',
                        },
                    }}>
                    <DialogTitle sx={{ backgroundColor: '#1E90FF', color: 'white', mb: 4 }}>
                        {selectedRow ? selectedRow.reportTitle : "Query Details"}
                    </DialogTitle>
                    <DialogContent className="p-5 max-h-96 overflow-y-auto">
                        {/* allData1.length === 0 && */ error ? (
                            <ErrorMessageBox errorMessage={error} />
                        ) : null}
                        {selectedRow.isDynamic === "Y" ? (
                            <div className="space-y-4 mt-4">
                                {Object.entries(selectedRow)
                                    .slice(3, -2)
                                    .map(([key, value], index) => (
                                        <div key={key} className="flex flex-col space-y-1">
                                            {key === "queryDetails" ? (
                                                <>
                                                    <TextField
                                                        id={key}
                                                        label={key}
                                                        value={value}
                                                        onChange={(e) => handleInputChange(key, e.target.value)}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                        multiline
                                                        rows={6}
                                                        style={{ width: '100%' }}
                                                    />
                                                    {/* Check if queryDetails contains 'var_' */}
                                                    {/*  {
                                                        // value.includes('var_') && 
                                                        (
                                                            (() => {
                                                                const regex = /var_(\w+)/g; // Regex to match var_ followed by word characters
                                                                const matches = value.match(regex);
                                                                
                                                                    globalVariableName = matches; // Assign to global variable
                                                                    return ( */}
                                                    <TextField
                                                        key={index}
                                                        id={variableName}
                                                        label={variableName}
                                                        value={selectedRow[globalVariableName] || ''}
                                                        onChange={(e) => {
                                                            const newValue = e.target.value;

                                                            // Update the specific variable without immediately updating queryDetails
                                                            handleInputChange(globalVariableName, newValue);
                                                        }}
                                                        onBlur={() => {
                                                            // Get the updated value from the input field
                                                            const updatedValue = selectedRow[globalVariableName] || '';

                                                            // Update queryDetails by replacing var_ with the new value
                                                            const updatedQueryDetails = value.replace(
                                                                new RegExp(`\\b${variableName}\\b`, 'g'),
                                                                updatedValue
                                                            );

                                                            // Update queryDetails in the state or props
                                                            handleInputChange('queryDetails', updatedQueryDetails);
                                                        }}
                                                        className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                        style={{ width: '100%' }}
                                                    />
                                                </>
                                            ) : (key === "reportTitle") ? (null) :
                                                <TextField
                                                    id={key}
                                                    label={key}
                                                    value={value}
                                                    onChange={(e) => handleInputChange(key, e.target.value)}
                                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                    rows={1}
                                                    disabled
                                                />}
                                        </div>
                                    ))}
                            </div>
                        ) : (<div className="space-y-4 mt-4">
                            {Object.entries(selectedRow)
                                .slice(3, -2)
                                .map(([key, value], index) => (
                                    <div key={key} className="flex flex-col space-y-1">
                                        {key === "queryDetails" ?
                                            <TextField
                                                id={key}
                                                label={key}
                                                value={value}
                                                onChange={(e) => handleInputChange(key, e.target.value)}
                                                className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                multiline
                                                rows={6}
                                                style={{ width: '100%' }}
                                            />

                                            : (key === "reportTitle") ? (null) :
                                                <TextField
                                                    id={key}
                                                    label={key}
                                                    value={value}
                                                    onChange={(e) => handleInputChange(key, e.target.value)}
                                                    className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                    rows={1}
                                                    disabled
                                                />}
                                    </div>
                                ))}
                        </div>)}

                    </DialogContent>
                    <DialogActions sx={{ mb: 2, mr: 4 }}>
                        <MultiColorButton
                            id="buttonClose"
                            label=" Close "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleCloseModal}

                        />
                        <MultiColorButton
                            id="buttonExecute"
                            label=" Run "
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleExecute}
                            loading={isLoading}
                        />

                    </DialogActions>
                </Dialog>
            )}
        </div>
    );
};

export default MuiDataGridMysqlCRUD;