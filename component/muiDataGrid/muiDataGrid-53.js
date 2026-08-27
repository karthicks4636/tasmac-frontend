// component/muiDataGrid/muiDataGrid.js
import React, { useEffect, useState, useRef, useMemo } from 'react';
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
import ViewDataComponent from './view';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandIcon from '@mui/icons-material/Expand';
import ToggleSwitch from '@/shared/layout-components/toggleSwitch/toggleSwitch';
import { toggleButtonClasses } from '@mui/material';

// Custom Toolbar Component
const CustomToolbar = ({ onRefresh, onAutoSize }) => {
    return (
        <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            <Button onClick={onRefresh} startIcon={<RefreshIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                REFRESH
            </Button>
            <Button onClick={onAutoSize} startIcon={<ExpandIcon sx={{ transform: 'rotate(90deg)' }} />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                AUTOSIZE COLUMNS
            </Button>
        </GridToolbarContainer>
    );
};

// Function to compute the total row
const computeTotalRow = (columns, rows) => {
    const totals = { id: "Total" };

    columns.forEach((column) => {
        if (column.showTotal === false) return; // Skip total calculation if showTotal is false

        const isNumeric = rows.some((row) => {
            const value = row[column.field]?.toString().replace(/,/g, "");
            return !isNaN(parseFloat(value)) && isFinite(value);
        });

        if (isNumeric) {
            totals[column.field] = rows.reduce((sum, row) => {
                const value = parseFloat((row[column.field] || "0").toString().replace(/,/g, ""));
                return sum + (isNaN(value) ? 0 : value);
            }, 0).toLocaleString("en-IN"); // Format in Indian number system
        }
    });

    return totals;
};

const MuiDataGrid53 = ({ columns, rows, pageTitle, isRefreshed, onSearch, isButtonVisible, toggleSwitchChange }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [resizeCount, setResizeCount] = useState(0); // Track resize events
    const gridContainerRef = useRef(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedRowId, setSelectedRowId] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [totalledRows, setTotalledRows] = useState([]);
    const [serializedColumns, setSerializedColumns] = useState([]);
    const [filteredRows, setFilteredRows] = useState([]);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [columnWidths, setColumnWidths] = useState({});

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    // Add ID to columns if not available
    useEffect(() => {
        const hasIdField = columns.some(col => col.field === 'id');
        const enhancedColumns = hasIdField
            ? columns
            : [{ field: 'id', title: 'Sr. No.' }, ...columns];

        setSerializedColumns(enhancedColumns);
    }, [columns]);

    // Calculate and add Total row at end of table
    useEffect(() => {
        if (!serializedColumns.length) return; // Ensure columns are set before computing rows

        // const totalRows = computeTotalRow(serializedColumns, rows);
        // const totals = { id: "Total" };

        // // Only add totalRows if it has more keys than `totals`
        // const updatedRows = Object.keys(totalRows).length > Object.keys(totals).length
        //     ? [...rows, totalRows]
        //     : rows;
        setTotalledRows(rows);
        // handleAutoSizeColumns();
    }, [serializedColumns, rows]);

    // Handle column resizing
    useEffect(() => {
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                if (entry.contentRect.width) {
                    if (apiRef.current) {
                        setTimeout(() => {
                            apiRef.current.autosizeColumns(autosizeOptions);
                        }, 300); // Adjust timeout duration as needed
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

    // Handle search query change
    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    // Handle pagination model changes
    const handlePaginationModelChange = (newModel) => {
        console.log('Pagination Model Changed:', newModel);
        setPaginationModel(newModel);
    };

    // Format rows with "NA" for null strings and 0 for null numbers, excluding the 'id' field
    const formattedRows = useMemo(() => {
        return totalledRows.map((row) => {
            const formattedRow = { ...row };
            serializedColumns.forEach((col) => {
                // Skip formatting for the 'id' field
                if (col.field === 'id') return;

                // Apply formatting for other fields
                if (formattedRow[col.field] === null || formattedRow[col.field] === undefined) {
                    formattedRow[col.field] = col.type === 'number' ? 0 : ' - ';
                }
            });
            return formattedRow;
        });
    }, [totalledRows, serializedColumns]);

    // Filter data based on search query
    const filteredData = SearchData(formattedRows, searchQuery);

    // Handle refresh
    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    // Handle row selection
    const handleRowSelectionChange = (newSelection) => {
        const selectedRowData = newSelection.map((id) => rows[id - 1]);
        setSelectedRows(selectedRowData);
        setSelectedRowId(newSelection);
        setIsModalOpen(true);
    };

    // Handle double-click row selection
    const handleDoubleClickRowSelectionChange = (newSelection) => {
        const selectedRowData = [newSelection];
        setSelectedRows(selectedRowData);
        setSelectedRowId([newSelection.id]);
        setIsModalOpen(true);
    };

    // Handle auto-size columns
    const handleAutoSizeColumns = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    // Handle visibility change
    const handleVisibilityChange = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    // Handle modal close
    const handleCloseModal = () => {
        setIsModalOpen(false);
        if (apiRef.current) {
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    const renderSwitchCell = (params) => {
        // console.log(`renderSwitchCell params:`, params);
        return (
            <ToggleSwitch
                checked={params.value === 1} // 1 represents "ON" and 0 represents "OFF"
                onChange={(event) => {
                    toggleSwitchChange({
                        ...params,
                        value: event.target.checked ? 1 : 0
                    });
                }}
            />
        );
    };

    return (
        <div
            className="box-body"
            ref={gridContainerRef}
            style={{ animation: "fadeIn 0.1s" }}
            onAnimationStart={handleVisibilityChange}
        >
            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">
                <div className="flex gap-4 flex-1 flex-wrap">
                    {isButtonVisible === 0 || isButtonVisible === null || isButtonVisible === undefined ? (
                        <MultiColorButton
                            className="flex-2"
                            disabled={filteredData?.length ? false : true}
                            id="pdfSubmit"
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={() => {
                                const gridState = apiRef.current.state;
                                const allRowsMap = apiRef.current.getRowModels();
                                const allRows = Array.from(allRowsMap.values());

                                let visibleRows;
                                if (Object.keys(gridState.filter.filteredRowsLookup).length > 0) {
                                    visibleRows = allRows.filter((row) => gridState.filter.filteredRowsLookup[row.id]);
                                } else {
                                    visibleRows = allRows;
                                }

                                const rowsToExport = visibleRows
                                    .map((row, index) => ({ id: index + 1, ...row }))
                                    .sort((a, b) => {
                                        if (a.id === 'Total') return 1;
                                        if (b.id === 'Total') return -1;
                                        return a.id - b.id;
                                    });
                                serializedColumns?.length > 5
                                    ? exportToPDFLandscape(serializedColumns, rowsToExport, pageTitle || "PDF report")
                                    : exportToPDF(serializedColumns, rowsToExport, pageTitle);
                            }}
                        />)
                        : null
                    }
                    <MultiColorButton
                        className="flex-2"
                        disabled={filteredData?.length ? false : true}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => {
                            const gridState = apiRef.current.state;
                            const allRowsMap = apiRef.current.getRowModels();
                            const allRows = Array.from(allRowsMap.values());

                            let visibleRows;
                            if (Object.keys(gridState.filter.filteredRowsLookup).length > 0) {
                                visibleRows = allRows.filter((row) => gridState.filter.filteredRowsLookup[row.id]);
                            } else {
                                visibleRows = allRows;
                            }

                            const rowsToExport = visibleRows
                                .map((row, index) => ({ id: index + 1, ...row }))
                                .sort((a, b) => {
                                    if (a.id === 'Total') return 1;
                                    if (b.id === 'Total') return -1;
                                    return a.id - b.id;
                                });
                            exportToExcel(serializedColumns, rowsToExport, pageTitle);
                        }}
                    />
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
                    rows={filteredData && filteredData.map((row, index) => ({ id: index + 1, ...row }))}
                    columns={[
                        {
                            field: 'view',
                            headerName: 'View',
                            width: 20,
                            headerClassName: 'super-app-theme--header',
                            renderCell: (params) => (
                                <VisibilityIcon
                                    className='active:scale-90 duration-200'
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleDoubleClickRowSelectionChange(params.row)}
                                />
                            ),
                        },
                        ...(Array.isArray(serializedColumns)
                            ? serializedColumns.map((col, index) => ({
                                field: col.field,
                                headerName: col.title,
                                type: col.type || 'string',
                                headerClassName: 'super-app-theme--header',
                                filterable: true,
                                renderCell: (params) => {
                                    if (col.field === "isStockVerification") {
                                        return renderSwitchCell(params);
                                    }
                                    return params.value;
                                }
                            }))
                            : []
                        )
                    ]}
                    autosizeOnMount
                    autosizeOptions={autosizeOptions}
                    initialState={{
                        density: "compact",

                    }}
                    paginationModel={paginationModel}
                    onPaginationModelChange={handlePaginationModelChange}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    paginationMode="client"
                    autoHeight
                    slots={{
                        toolbar: () => <CustomToolbar onRefresh={handleRefresh} onAutoSize={handleAutoSizeColumns} />,
                    }}
                    rowSelectionModel={selectedRowId}
                    onRowDoubleClick={(params) => handleDoubleClickRowSelectionChange(params.row)}
                    sx={{
                        boxShadow: 3,
                        border: '0.5px solid rgba(224, 224, 224, 1)',
                        // borderRadius: '8px',
                        '& .super-app-theme--header': {
                            background: 'rgba(4, 21 ,243, 0.3)',
                            fontWeight: 'bold !important',
                            color: '#102a42',
                            // borderBottom: '2px solid rgba(0, 0, 0, 0.2)',
                        },
                        '& .MuiDataGrid-row': {
                            transition: 'transform 0.3s, box-shadow 0.3s',
                        },
                        '& .MuiDataGrid-row:hover': {
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                            // transform: 'scale(1.02)',
                            zIndex: 1,
                        },
                        '& .MuiDataGrid-columnSeparator': {
                            visibility: 'visible',
                            color: 'rgba(0, 0, 0, 0.2)',
                        },
                        '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnSeparator': {
                            color: 'white !important', // Ensuring only the header separators are white
                        },
                        '& .MuiDataGrid-cell': {
                            borderRight: '1px solid rgba(224, 224, 224, 0.6)',
                        },
                        '& .MuiDataGrid-cell:last-child': {
                            borderRight: 'none',
                        },
                        '& .MuiDataGrid-row:nth-of-type(even)': {
                            backgroundColor: 'rgba(0, 0, 0, 0.03)',
                        },
                        '& .MuiDataGrid-row.Mui-selected': {
                            backgroundColor: 'rgba(25, 118, 210, 0.1) !important',
                            '&:hover': {
                                backgroundColor: 'rgba(25, 118, 210, 0.2) !important',
                            },
                        },
                        '& .MuiDataGrid-columnHeaders': {
                            borderBottom: '2px solid rgba(0, 0, 0, 0.2)',
                        },
                        '& .MuiDataGrid-footerContainer': {
                            backgroundColor: 'rgba(0, 0, 0, 0.05)',
                            borderTop: '1px solid rgba(0, 0, 0, 0.2)',
                        },
                        '& .MuiDataGrid-scrollbar': {
                            '&::-webkit-scrollbar': {
                                width: '8px',
                                height: '8px',
                            },
                            '&::-webkit-scrollbar-thumb': {
                                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                                borderRadius: '8px',
                            },
                        },
                    }}
                />
            </div>
            {isModalOpen ?
                <ViewDataComponent
                    columns={columns}
                    row={selectedRows}
                    pageTitle={pageTitle}
                    onClose={handleCloseModal}
                />
                : null}
        </div>
    );
};

export default MuiDataGrid53;