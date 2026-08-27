import React, { useEffect, useState, useRef } from 'react';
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
import MuiDataGrid from './muiDataGrid';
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
    const gridContainerRef = useRef(null);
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
    const [processedQueryDetails, setProcessedQueryDetails] = useState("");
    const [variableNames, setVariableNames] = useState([]);
    const [inputValues, setInputValues] = useState({});
    const [queryTitle, setQueryTitle] = useState("");

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    useEffect(() => {
        const autoSize = () => {
            if (apiRef.current) {
                apiRef.current.autosizeColumns(autosizeOptions); // (autosizeOptions);
            }
        };
        autoSize();
    }, [columns, rows]);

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
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    useEffect(() => {
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                if (entry.contentRect.width) {
                    if (apiRef.current) {
                        apiRef.current.autosizeColumns(autosizeOptions);
                    }
                }
            }
        });

        if (gridContainerRef.current) {
            resizeObserver.observe(gridContainerRef.current);
        }

        return () => {
            if (gridContainerRef.current) {
                resizeObserver.unobserve(gridContainerRef.current);
            }
        };
    }, [apiRef]);

    // useEffect(() => {
    //     const timeoutId = setTimeout(() => {
    //         autosizeColumns(autosizeOptions);
    //     }, 100);

    //     return () => clearTimeout(timeoutId);
    // }, [resizeCount, columns, rows]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const filteredData = SearchData(rows, searchQuery);

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    const handleViewClick = (rowData) => {
        console.log("rowData:", rowData);
        // console.log("rowData1:", Object.entries(rowData));
        // console.log("rowData2:", Object.entries(rowData).slice(3, -2));

        setSelectedRow(rowData);
        // const queryDetails = rowData.queryDetails; // e.g., "SELECT * FROM tasmac_tnt.depot_outward_cases WHERE `IndentId` = var_IndentId"

        // // Use a regex to find the variable name starting with 'var_' and ending at the next space
        // const match = queryDetails.match(/(var_\w+)/); // This regex captures 'var_' followed by word characters

        // if (match) {
        //     setVariableName(match[0]); // This will be 'var_IndentId'
        //     //console.log(variableName); // Output the variable name
        //     // You can now use setVariableName as needed
        // }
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

    // const handleChange = (varName, newValue) => {
    //     // Update only the processedQueryDetails, keeping queryDetails unchanged
    //     const stringOrNumber = isNaN(Number(newValue.replace(/'/g, ''))) ? `'${newValue.replace(/'/g, '')}'` : newValue.replace(/'/g, '');
    //     setProcessedQueryDetails(
    //         selectedRow?.queryDetails.replace(new RegExp(`\\b${varName}\\b`, "g"), stringOrNumber)
    //     );
    //     setInputValues((prev) => ({
    //         ...prev,
    //         [varName]: newValue,
    //     }));
    // };

    const handleChange = (varName, newValue) => {
        // Ensure proper formatting (string values enclosed in quotes)
        const stringOrNumber = isNaN(Number(newValue.replace(/'/g, ''))) ? `'${newValue.replace(/'/g, '')}'` : newValue.replace(/'/g, '');
        
        setInputValues((prev) => ({
            ...prev,
            [varName]: stringOrNumber,
        }));
    
        // Regenerate processedQueryDetails using original queryDetails
        setProcessedQueryDetails(() => {
            let updatedQuery = selectedRow?.queryDetails || "";
            Object.entries({ ...inputValues, [varName]: stringOrNumber }).forEach(([key, value]) => {
                updatedQuery = updatedQuery.replace(new RegExp(`\\b${key}\\b`, "g"), value);
            });
            return updatedQuery;
        });
    };

    // Extract var_ variables and update state when selectedRow changes
    useEffect(() => {
        if (processedQueryDetails) {
            console.log("processedQueryDetails:", processedQueryDetails);
        }
    }, [processedQueryDetails]);

    // Extract var_ variables and update state when selectedRow changes
    useEffect(() => {
        if (selectedRow?.queryDetails) {
            setProcessedQueryDetails(selectedRow.queryDetails);
            const extractedVars = selectedRow.queryDetails.match(/\bvar_\w+\b/g) || [];
            setVariableNames(extractedVars);

            // Initialize state with empty values for all extracted variables
            const initialValues = extractedVars.reduce((acc, varName) => {
                acc[varName] = "";
                return acc;
            }, {});
            setInputValues(initialValues);
        }
    }, [selectedRow]);

    const handleExecute = async () => {
        if (selectedRow) {
            setAllData1([]);
            setIsLoading(true);
            setQueryTitle(selectedRow.reportTitle);
            const params = {
                serverName: selectedRow.serverName, // Assuming serverName is part of selectedRow
                dbName: selectedRow.dbName,
                // queryString: selectedRow.queryDetails,
                queryString: processedQueryDetails,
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

    // Handle form submission
    const handleSubmit = (e) => {
        e.preventDefault();

        // Check for empty required fields
        const emptyFields = variableNames.filter((varName) => !inputValues[varName]);
        if (emptyFields.length > 0) {
            setError("Please fill in all required fields.");
            return;
        }

        // Proceed with form submission
        handleExecute();
    };

    // Function to trigger auto-sizing when visible
    const handleVisibilityChange = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    return (
        <div
            className="box-body pt-0"
            ref={gridContainerRef}
            style={{ animation: "fadeIn 0.1s" }}
            onAnimationStart={handleVisibilityChange}
        >
            {/* DataGrid to display fetched data */}
            <div className="box mt-4"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : allData1.length > 0 ? (
                    <MuiDataGrid
                        columns={columns1}
                        rows={allData1}
                        isButtonVisible
                        pageTitle={queryTitle}
                        isRefreshed={handleRefresh}
                    // onSearch={chartData?.data && chartData?.data[3]}
                    />
                ) : (
                    null)}
            </div>

            <div className="flex p-0 justify-end gap-4 flex-wrap items-center mt-0 mb-2 ">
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
                        // sno: index + 1,
                        ...row
                    }))}
                    columns={[
                        ...columns
                            .filter((col) => col.reportDisplay === true)
                            .map((col) => ({
                                field: col.field,
                                headerName: col.title,
                                type: col.type || 'string',
                                headerClassName: 'super-app-theme--header',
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
                            // transform: 'scale(1.01)',
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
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
                            // width: '1000px',
                            width: '70%',
                            minWidth: '40%',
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
                        {selectedRow.isDynamic === "Y" ?
                            (<div className='flex flex-col gap-2'>
                                <div className="grid grid-cols-2 gap-2 mt-4">
                                    {columns
                                        .filter((col) => col.popupDisplay === true)
                                        .map((col, index) => (
                                            <div key={index} className="flex flex-col space-y-1">
                                                {(
                                                    <div className="flex p-2 rounded-md border-2 bg-gray-50 hover:bg-gray-100 items-center">
                                                        <span className="text-lg font-bold text-gray-700">{col.title}: </span>
                                                        <span className="ml-2 text-lg text-gray-800">{selectedRow[col.field]}</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    }
                                </div>
                                {variableNames.map((variableName, index) => {
                                    const formattedLabel = variableName
                                        .replace(/([A-Z])/g, " $1")
                                        .replace(/var_/, "")
                                        .replace(/^./, (str) => str.toUpperCase());

                                    return (
                                        <div key={index} className={`flex justify-start rounded-md border-2 ${error && !inputValues[variableName] ? 'bg-red-100 border-red-500' : 'bg-gray-50 hover:bg-gray-100 border-gray-300'} items-center px-2`}>
                                            <span className="text-lg font-bold text-gray-700">{formattedLabel}: </span>
                                            <TextField
                                                id={variableName}
                                                // label={formattedLabel}
                                                value={inputValues[variableName].replace(/'/g,'')}
                                                onChange={(e) => handleChange(variableName, e.target.value)}
                                                className="border border-gray-300 rounded-lg px-3 py-2 focus:border-blue-500 focus:ring focus:ring-blue-300 transition-all"
                                                required
                                            // style={{ width: "100%" }}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                            )
                            : (
                                <div className="grid grid-cols-2 gap-2 mt-4">
                                    {columns
                                        .filter((col) => col.popupDisplay === true)
                                        .map((col, index) => (
                                            <div key={index} className="flex flex-col space-y-1">
                                                {(
                                                    <div className="flex p-2 rounded-md border-2 bg-gray-50 hover:bg-gray-100 items-center">
                                                        <span className="text-lg font-bold text-gray-700">{col.title}: </span>
                                                        <span className="ml-2 text-lg text-gray-800">{selectedRow[col.field]}</span>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    }
                                </div>
                            )}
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
                            label="Run"
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            // onClick={handleExecute}
                            onClick={handleSubmit}
                            loading={isLoading}
                        />

                    </DialogActions>
                </Dialog>
            )}
        </div>
    );
};

export default MuiDataGridMysqlCRUD;