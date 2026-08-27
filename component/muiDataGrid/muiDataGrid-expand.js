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
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import MuiDataGrid from './muiDataGrid';
import ExpandIcon from '@mui/icons-material/Expand';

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

const computeTotalRow = (columns, rows) => {
    const totals = { id: "Total" };

    columns.forEach((column) => {
        if (column.showTotal === false) return;

        const isNumeric = rows.some((row) => {
            const value = row[column.field]?.toString().replace(/,/g, "");
            return !isNaN(parseFloat(value)) && isFinite(value);
        });

        if (isNumeric) {
            totals[column.field] = rows.reduce((sum, row) => {
                const value = parseFloat((row[column.field] || "0").toString().replace(/,/g, ""));
                return sum + (isNaN(value) ? 0 : value);
            }, 0).toLocaleString("en-IN");
        }
    });

    return totals;
};

const MuiDataGridExpand = ({ columns, rows, pageTitle, isRefreshed, onSearch, isButtonVisible, columns1, rows2, pageTitle1 }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [resizeCount, setResizeCount] = useState(0);
    const gridContainerRef = useRef(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedRowId, setSelectedRowId] = useState([]);
    const [totalledRows, setTotalledRows] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [expandedRowId, setExpandedRowId] = useState(null);
    const [expandedRowData, setExpandedRowData] = useState([]);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [serializedColumns, setSerializedColumns] = useState([]);

    // Deduplicate columns for expanded grid
    const deduplicatedColumns = useMemo(() => {
        const seenFields = new Set();
        return columns1.filter((col) => {
            if (seenFields.has(col.field)) return false;
            seenFields.add(col.field);
            return true;
        });
    }, [columns1]);

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    useEffect(() => {
        const hasIdField = columns.some(col => col.field === 'id');
        const enhancedColumns = hasIdField ? columns : [{ field: 'id', title: 'Sr. No.' }, ...columns];
        setSerializedColumns(enhancedColumns);
    }, [columns]);

    useEffect(() => {
        if (!serializedColumns.length) return;

        const totalRows = computeTotalRow(serializedColumns, rows);
        const totals = { id: "Total" };

        const updatedRows = Object.keys(totalRows).length > Object.keys(totals).length
            ? [...rows, totalRows]
            : rows;
        setTotalledRows(updatedRows);
    }, [serializedColumns, rows]);

    useEffect(() => {
        const handleResize = () => setResizeCount((prev) => prev + 1);
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        const resizeObserver = new ResizeObserver((entries) => {
            for (let entry of entries) {
                if (entry.contentRect.width && apiRef.current) {
                    apiRef.current.autosizeColumns(autosizeOptions);
                }
            }
        });

        if (gridContainerRef.current) resizeObserver.observe(gridContainerRef.current);
        return () => {
            if (gridContainerRef.current) resizeObserver.unobserve(gridContainerRef.current);
        };
    }, [apiRef]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    const handlePaginationModelChange = (newModel) => {
        setPaginationModel(newModel);
    };

    const sortedRows = useMemo(() => {
        if (!totalledRows.length) return [];
        let rowsCopy = [...totalledRows];
        const totalRowIndex = rowsCopy.findIndex(row => row.id === "Total");
        if (totalRowIndex === -1) return rowsCopy;

        const [totalRow] = rowsCopy.splice(totalRowIndex, 1);
        const { page, pageSize } = paginationModel;
        const totalPages = Math.ceil(rowsCopy.length / pageSize);
        const start = page * pageSize;
        let end = Math.min(start + pageSize, rowsCopy.length);

        return page === totalPages - 1
            ? [...rowsCopy.slice(0, start), ...rowsCopy.slice(start, end), totalRow]
            : [...rowsCopy.slice(0, end - 1), totalRow, ...rowsCopy.slice(end - 1)];
    }, [totalledRows, paginationModel]);

    const filteredData = SearchData(sortedRows, searchQuery);
    const rows1 = filteredData.map((row, index) => ({ id: index + 1, ...row }));

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    const handleRowSelectionChange = (newSelection) => {
        const selectedRowData = newSelection.map((id) => rows[id - 1]);
        setSelectedRows(prevState => JSON.stringify(prevState) === JSON.stringify(selectedRowData) ? [] : selectedRowData);
        setSelectedRowId(prevState => JSON.stringify(prevState) === JSON.stringify(newSelection) ? [] : newSelection);
        setIsModalOpen(true);
    };

    const handleDoubleClickRowSelectionChange = (newSelection) => {
        const selectedRowData = [newSelection];
        setSelectedRows(selectedRowData);
        setSelectedRowId([newSelection.id]);
        setIsModalOpen(true);
    };

    const handleVisibilityChange = () => {
        apiRef.current?.autosizeColumns(autosizeOptions);
    };

    const handleExpandRow = (rowId) => {
        if (expandedRowId === rowId) {
            setExpandedRowId(null);
            setExpandedRowData(null);
        } else {
            setExpandedRowId(rowId);
            const selectedRow = rows1.find(row => row.id === rowId);
            setExpandedRowData(selectedRow.productDetails);
            apiRef.current.autosizeColumns(autosizeOptions);
            
            // Scroll to the expanded section
            setTimeout(() => {
                const element = document.getElementById('expanded-grid-section');
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }
            }, 100);
        }
    };

    const handleAutoSizeColumns = () => {
        apiRef.current?.autosizeColumns(autosizeOptions);
    };

    const handleCloseModal = () => setIsModalOpen(false);

    return (
        <div className="box-body" ref={gridContainerRef} style={{ animation: "fadeIn 0.1s" }} onAnimationStart={handleVisibilityChange}>
            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">
                <div className="flex gap-4 flex-1 flex-wrap">
                    {(isButtonVisible === 0 || isButtonVisible == null) && (
                        <MultiColorButton
                            className="flex-2"
                            disabled={!filteredData?.length}
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={() => {
                                const gridState = apiRef.current.state;
                                const allRows = Array.from(apiRef.current.getRowModels().values());
                                const visibleRows = Object.keys(gridState.filter.filteredRowsLookup).length > 0
                                    ? allRows.filter(row => gridState.filter.filteredRowsLookup[row.id])
                                    : allRows;

                                const rowsToExport = visibleRows
                                    .map((row, index) => ({ id: index + 1, ...row }))
                                    .sort((a, b) => a.id === 'Total' ? 1 : b.id === 'Total' ? -1 : a.id - b.id);

                                serializedColumns?.length > 5
                                    ? exportToPDFLandscape(serializedColumns, rowsToExport, pageTitle || "PDF report")
                                    : exportToPDF(serializedColumns, rowsToExport, pageTitle);
                            }}
                        />
                    )}
                    <MultiColorButton
                        className="flex-2"
                        disabled={!filteredData?.length}
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => {
                            const gridState = apiRef.current.state;
                            const allRows = Array.from(apiRef.current.getRowModels().values());
                            const visibleRows = Object.keys(gridState.filter.filteredRowsLookup).length > 0
                                ? allRows.filter(row => gridState.filter.filteredRowsLookup[row.id])
                                : allRows;

                            const rowsToExport = visibleRows
                                .map((row, index) => ({ id: index + 1, ...row }))
                                .sort((a, b) => a.id === 'Total' ? 1 : b.id === 'Total' ? -1 : a.id - b.id);

                            exportToExcel(serializedColumns, rowsToExport, pageTitle);
                        }}
                    />
                </div>
                <div className="flex-3">
                    <KeywordSearchBox
                        type="text"
                        className='w-full h-8'
                        placeholder="Keyword Search"
                        value={searchQuery}
                        onChange={handleSearchChange}
                    />
                </div>
                <ToastContainer position="top-center" autoClose={3000} />
            </div>
            
            <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto">
                <DataGrid
                    key={JSON.stringify(columns)}
                    apiRef={apiRef}
                    rows={filteredData?.map((row, index) => ({ id: index + 1, ...row })) || []}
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
                        ...(serializedColumns.map(col => ({
                            field: col.field,
                            headerName: col.title,
                            type: col.type || 'string',
                            headerClassName: 'super-app-theme--header',
                            filterable: true,
                        }))),
                        {
                            field: 'action',
                            headerName: 'Action',
                            width: 100,
                            headerClassName: 'super-app-theme--header',
                            renderCell: (params) => (
                                params.row.id !== "Total" && (
                                    <Button
                                        variant="contained"
                                        color="primary"
                                        startIcon={<ExpandMoreIcon />}
                                        onClick={() => handleExpandRow(params.row.id)}
                                        size="small"
                                        sx={{ padding: '4px 8px', mt: '4px', mb: '4px' }}
                                    >
                                        Expand
                                    </Button>
                                )
                            ),
                        }
                    ]}
                    autosizeOnMount
                    autosizeOptions={autosizeOptions}
                    initialState={{ density: "compact" }}
                    paginationModel={paginationModel}
                    onPaginationModelChange={handlePaginationModelChange}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    paginationMode="client"
                    autoHeight
                    slots={{ toolbar: () => <CustomToolbar onRefresh={handleRefresh} onAutoSize={handleAutoSizeColumns} /> }}
                    rowSelectionModel={selectedRowId}
                    onRowDoubleClick={(params) => handleDoubleClickRowSelectionChange(params.row)}
                    sx={{
                        boxShadow: 2,
                        border: 0,
                        width: '100%',
                        '& .super-app-theme--header': { 
                            backgroundColor: 'rgba(4, 21, 243, 0.21)', 
                            fontWeight: 'bold' 
                        },
                        '& .MuiDataGrid-row': { 
                            transition: 'transform 0.3s, box-shadow 0.3s' 
                        },
                        '& .MuiDataGrid-row:hover': { 
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', 
                            zIndex: 1 
                        },
                        "& .MuiDataGrid-columnHeaderTitle": { 
                            whiteSpace: "normal", 
                            lineHeight: "normal", 
                            py: "4px" 
                        },
                        "& .MuiDataGrid-columnHeader": { 
                            height: "unset !important" 
                        },
                        "& .MuiDataGrid-columnHeaders": { 
                            maxHeight: "168px !important" 
                        }
                    }}
                />
            </div>

            {expandedRowId && (
                <div 
                    id="expanded-grid-section" 
                    className="box" 
                    style={{ 
                        border: "none", 
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)", 
                        marginTop: '16px',
                        width: '100%'
                    }}
                >
                    <div className="box-body">
                        <h5 style={{ fontWeight: "bold", fontSize: "18px" }}>{pageTitle1 || ""}</h5>
                    </div>
                    <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto">
                        <MuiDataGrid
                            columns={deduplicatedColumns}
                            rows={expandedRowData || []}
                            pageTitle={pageTitle1}
                            isRefreshed={handleRefresh}
                            sx={{
                                width: '100%',
                                boxShadow: 2,
                                border: 0,
                                '& .super-app-theme--header': { 
                                    backgroundColor: 'rgba(4, 21, 243, 0.21)', 
                                    fontWeight: 'bold' 
                                },
                                '& .MuiDataGrid-row': { 
                                    transition: 'transform 0.3s, box-shadow 0.3s' 
                                },
                                '& .MuiDataGrid-row:hover': { 
                                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)', 
                                    zIndex: 1 
                                },
                                "& .MuiDataGrid-columnHeaderTitle": { 
                                    whiteSpace: "normal", 
                                    lineHeight: "normal", 
                                    py: "4px" 
                                },
                                "& .MuiDataGrid-columnHeader": { 
                                    height: "unset !important" 
                                },
                                "& .MuiDataGrid-columnHeaders": { 
                                    maxHeight: "168px !important" 
                                }
                            }}
                        />
                    </div>
                </div>
            )}

            {isModalOpen && (
                <ViewDataComponent
                    columns={columns}
                    row={selectedRows}
                    pageTitle={pageTitle}
                    onClose={handleCloseModal}
                />
            )}
        </div>
    );
};

export default MuiDataGridExpand;
