// component/muiDataGrid/muiDataGrid.js
import React, { useEffect, useState, useRef, useMemo, useCallback } from 'react';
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
import FitScreenIcon from '@mui/icons-material/FitScreen';

// Custom Toolbar Component
const CustomToolbar = ({ onRefresh, onAutoSize, onFitToPage }) => {
    return (
        <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            <Button onClick={onRefresh} startIcon={<RefreshIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                REFRESH
            </Button>
            <Button onClick={onAutoSize} startIcon={<ExpandIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                AUTOSIZE
            </Button>
            <Button onClick={onFitToPage} startIcon={<FitScreenIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                FIT TO PAGE
            </Button>
        </GridToolbarContainer>
    );
};

// Function to check if a row is a "Total" row (case-insensitive)
const isTotalRow = (row) => {
    if (!row) return false;
    
    // Check common total row identifiers
    const totalIdentifiers = ['total', 'grand total', 'sum', 'subtotal', 'total amount'];
    
    // Check all string fields in the row
    return Object.keys(row).some(key => {
        const value = row[key];
        if (typeof value === 'string') {
            const lowerValue = value.toLowerCase().trim();
            return totalIdentifiers.some(identifier => lowerValue.includes(identifier));
        }
        return false;
    });
};

// Function to compute the total row based on filtered data
const computeTotalRow = (columns, rows) => {
    const totals = { id: "Total" };

    columns.forEach((column) => {
        if (column.showTotal === false || column.field === 'id') return;

        const isNumeric = rows.some((row) => {
            // Skip total rows in calculation
            if (isTotalRow(row)) return false;
            const value = row[column.field]?.toString().replace(/,/g, "");
            return !isNaN(parseFloat(value)) && isFinite(value);
        });

        if (isNumeric) {
            totals[column.field] = rows.reduce((sum, row) => {
                // Skip total rows in calculation
                if (isTotalRow(row)) return sum;
                const value = parseFloat((row[column.field] || "0").toString().replace(/,/g, ""));
                return sum + (isNaN(value) ? 0 : value);
            }, 0).toLocaleString("en-IN");
        } else {
            totals[column.field] = '-';
        }
    });

    return totals;
};

// Improved helper function to extract numeric value from string with commas and currency symbols
const extractNumericValue = (value) => {
    if (value === null || value === undefined || value === '' || value === '-') return 0;
    
    // Convert to string if it's not already
    const strValue = String(value);
    
    // Remove all non-numeric characters except decimal point and minus sign
    // This handles commas, currency symbols, spaces, etc.
    const cleanValue = strValue.replace(/[^\d.-]/g, '');
    
    // Handle empty string after cleaning
    if (cleanValue === '' || cleanValue === '-') return 0;
    
    const numValue = parseFloat(cleanValue);
    return isNaN(numValue) ? 0 : numValue;
};

// Custom comparator for numeric sorting
const numericComparator = (v1, v2) => {
    const num1 = extractNumericValue(v1);
    const num2 = extractNumericValue(v2);
    return num1 - num2;
};

// Function to check if PDF export should be allowed for the grid
const shouldShowPdfButton = (columns, isButtonVisible) => {
    // First check the global isButtonVisible prop
    if (isButtonVisible !== 0 && isButtonVisible !== null && isButtonVisible !== undefined) {
        return false;
    }
    
    // Check if any column has showPdf set to false
    const hasHiddenPdfColumn = columns.some(column => column.showPdf === false);
    
    // If any column has showPdf: false, hide the PDF button
    return !hasHiddenPdfColumn;
};

// Function to detect if a column contains numeric data
const isColumnNumeric = (rows, field) => {
    if (!rows.length) return false;
    
    // Filter out total rows from the sample
    const nonTotalRows = rows.filter(row => !isTotalRow(row));
    if (!nonTotalRows.length) return false;
    
    // Sample some rows to determine if the column contains numeric data
    const sampleSize = Math.min(10, nonTotalRows.length);
    let numericCount = 0;
    
    for (let i = 0; i < sampleSize; i++) {
        const value = nonTotalRows[i][field];
        if (value !== null && value !== undefined && value !== '') {
            const cleanedValue = String(value).replace(/[^\d.-]/g, '');
            if (cleanedValue !== '' && !isNaN(parseFloat(cleanedValue))) {
                numericCount++;
            }
        }
    }
    
    // If at least 30% of sampled values are numeric, treat column as numeric
    return numericCount / sampleSize >= 0.3;
};

const MuiDataGrid = ({ columns, rows, pageTitle, isRefreshed, onSearch, isButtonVisible }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const gridContainerRef = useRef(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedRowId, setSelectedRowId] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    // Add ID to columns if not available
    const serializedColumns = useMemo(() => {
        const hasIdField = columns.some(col => col.field === 'id');
        return hasIdField ? columns : [{ field: 'id', title: 'Sr. No.', showTotal: false }, ...columns];
    }, [columns]);

    // Check if PDF button should be shown
    const showPdfButton = useMemo(() => {
        return shouldShowPdfButton(serializedColumns, isButtonVisible);
    }, [serializedColumns, isButtonVisible]);

    // Filter data based on search query
    const filteredData = useMemo(() => {
        // Separate total rows and non-total rows
        const totalRows = rows.filter(row => isTotalRow(row));
        const nonTotalRows = rows.filter(row => !isTotalRow(row));
        
        // Search only on non-total rows
        const searchedNonTotalRows = SearchData(nonTotalRows, searchQuery);
        
        // Always include total rows at the end
        return [...searchedNonTotalRows, ...totalRows];
    }, [rows, searchQuery]);

    // Calculate total row based on filtered data (excluding existing total rows)
    const totalRow = useMemo(() => {
        const nonTotalRows = filteredData.filter(row => !isTotalRow(row));
        return computeTotalRow(serializedColumns, nonTotalRows);
    }, [serializedColumns, filteredData]);

    // Format and prepare all rows with correct serial numbers and total
    const allRows = useMemo(() => {
        // Separate total rows and non-total rows
        const existingTotalRows = filteredData.filter(row => isTotalRow(row));
        const nonTotalRows = filteredData.filter(row => !isTotalRow(row));
        
        // Format regular rows with sequential IDs
        const formattedRows = nonTotalRows.map((row, index) => {
            const formattedRow = { ...row, id: index + 1 };
            serializedColumns.forEach((col) => {
                if (col.field === 'id') return;
                if (formattedRow[col.field] === null || formattedRow[col.field] === undefined) {
                    formattedRow[col.field] = col.type === 'number' ? 0 : ' - ';
                }
            });
            return formattedRow;
        });

        // Add calculated total row if it has values and no existing total rows
        let allRowsArray = [...formattedRows];
        
        // Add existing total rows with special handling
        existingTotalRows.forEach((totalRow, index) => {
            const formattedTotalRow = { 
                ...totalRow, 
                id: `total_${index}`,
                // Ensure total rows don't have sequential numbers in the id field
                [serializedColumns[0]?.field === 'id' ? serializedColumns[0].field : 'id']: ''
            };
            allRowsArray.push(formattedTotalRow);
        });

        // Add calculated total row at the end if needed
        const hasCalculatedTotal = Object.keys(totalRow).length > 1; // More than just 'id' field
        const hasExistingTotals = existingTotalRows.length > 0;
        
        if (hasCalculatedTotal && !hasExistingTotals) {
            // Ensure the calculated total row doesn't have a serial number
            const finalTotalRow = { ...totalRow };
            if (serializedColumns[0]?.field === 'id') {
                finalTotalRow[serializedColumns[0].field] = '';
            }
            allRowsArray.push(finalTotalRow);
        }

        return allRowsArray;
    }, [filteredData, serializedColumns, totalRow]);

    // Calculate row count excluding total rows for pagination
    const rowCount = useMemo(() => {
        return allRows.filter(row => !isTotalRow(row)).length;
    }, [allRows]);

    // Prepare rows for DataGrid
    const dataGridRows = useMemo(() => {
        return allRows;
    }, [allRows]);

    // Handle refresh
    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    // Handle search query change
    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    // Handle pagination model changes
    const handlePaginationModelChange = (newModel) => {
        setPaginationModel(newModel);
    };

    // Handle double-click row selection
    const handleDoubleClickRowSelectionChange = (newSelection) => {
        setSelectedRows([newSelection]);
        setSelectedRowId([newSelection.id]);
        setIsModalOpen(true);
    };

    // Handle auto-size columns
    const handleAutoSizeColumns = () => {
        apiRef.current?.autosizeColumns(autosizeOptions);
    };

    // Handle fit to page
    const handleFitToPage = useCallback(() => {
        if (!gridContainerRef.current || !apiRef.current) return;
        
        const containerWidth = gridContainerRef.current.offsetWidth;
        const MIN_COLUMN_WIDTH = 80;
        const MAX_COLUMN_WIDTH = 400;
        const PADDING = 32;
        const VIEW_COLUMN_WIDTH = 80;
        
        let availableWidth = containerWidth - PADDING - VIEW_COLUMN_WIDTH;
        const totalColumns = serializedColumns.length;
        
        if (totalColumns === 0) return;
        
        let equalWidth = Math.max(MIN_COLUMN_WIDTH, availableWidth / totalColumns);
        equalWidth = Math.min(equalWidth, MAX_COLUMN_WIDTH);
        
        serializedColumns.forEach(col => {
            apiRef.current.setColumnWidth(col.field, Math.floor(equalWidth));
        });
        
        apiRef.current.setColumnWidth('view', VIEW_COLUMN_WIDTH);
    }, [apiRef, serializedColumns]);

    // Handle visibility change
    const handleVisibilityChange = () => {
        apiRef.current?.autosizeColumns(autosizeOptions);
    };

    // Handle modal close
    const handleCloseModal = () => {
        setIsModalOpen(false);
        apiRef.current?.autosizeColumns(autosizeOptions);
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
                    {/* Show PDF button only when no column has showPdf: false */}
                    {showPdfButton && (
                        <MultiColorButton
                            className="flex-2"
                            disabled={!filteredData.length}
                            id="pdfSubmit"
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={() => {
                                const gridState = apiRef.current.state;
                                const allRowsMap = apiRef.current.getRowModels();
                                const allRows = Array.from(allRowsMap.values());

                                let visibleRows = Object.keys(gridState.filter.filteredRowsLookup).length > 0
                                    ? allRows.filter(row => gridState.filter.filteredRowsLookup[row.id])
                                    : allRows;

                                const rowsToExport = visibleRows
                                    .map((row, index) => ({ ...row }))
                                    .sort((a, b) => {
                                        if (isTotalRow(a)) return 1;
                                        if (isTotalRow(b)) return -1;
                                        return a.id - b.id;
                                    });
                                
                                serializedColumns?.length > 5
                                    ? exportToPDFLandscape(serializedColumns, rowsToExport, pageTitle || "PDF report")
                                    : exportToPDF(serializedColumns, rowsToExport, pageTitle);
                            }}
                        />
                    )}
                    <MultiColorButton
                        className="flex-2"
                        disabled={!filteredData.length}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => {
                            const gridState = apiRef.current.state;
                            const allRowsMap = apiRef.current.getRowModels();
                            const allRows = Array.from(allRowsMap.values());

                            let visibleRows = Object.keys(gridState.filter.filteredRowsLookup).length > 0
                                ? allRows.filter(row => gridState.filter.filteredRowsLookup[row.id])
                                : allRows;

                            const rowsToExport = visibleRows
                                .map((row, index) => ({ ...row }))
                                .sort((a, b) => {
                                    if (isTotalRow(a)) return 1;
                                    if (isTotalRow(b)) return -1;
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
            <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto">
                <DataGrid
                    key={JSON.stringify(columns) + searchQuery}
                    apiRef={apiRef}
                    rows={dataGridRows}
                    rowCount={rowCount}
                    getRowId={(row) => row.id}
                    columns={[
                        {
                            field: 'view',
                            headerName: 'View',
                            width: 80,
                            headerClassName: 'super-app-theme--header',
                            renderCell: (params) => (
                                <VisibilityIcon
                                    className='active:scale-90 duration-200 cursor-pointer'
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleDoubleClickRowSelectionChange(params.row)}
                                />
                            ),
                        },
                        ...serializedColumns.map((col) => ({
                            field: col.field,
                            headerName: col.title,
                            type: col.type || 'string',
                            headerClassName: 'super-app-theme--header',
                            filterable: true,
                            sortable: col.field !== 'id', // Make ID column non-sortable to maintain sequence
                            resizable: true,
                            minWidth: 80,
                            maxWidth: 400,
                            flex: 1,
                            // Add custom sorting comparator for numeric columns
                            sortComparator: (col.type === 'number' || isColumnNumeric(dataGridRows.filter(row => !isTotalRow(row)), col.field)) 
                                ? numericComparator 
                                : undefined,
                            renderCell: (params) => {
                                const isTotal = isTotalRow(params.row);
                                
                                // For total rows, show empty in ID column
                                if (isTotal && col.field === 'id') {
                                    return (
                                        <div 
                                            style={{ 
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                                width: '100%',
                                                padding: '0 8px',
                                                lineHeight: '52px',
                                                fontWeight: 'bold',
                                                backgroundColor: 'rgba(0, 0, 0, 0.04)'
                                            }}
                                        >
                                            {/* Empty for ID column in total rows */}
                                        </div>
                                    );
                                }
                                
                                return (
                                    <div 
                                        style={{ 
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            width: '100%',
                                            padding: '0 8px',
                                            lineHeight: '52px',
                                            fontWeight: isTotal ? 'bold' : 'normal',
                                            backgroundColor: isTotal ? 'rgba(0, 0, 0, 0.04)' : 'transparent'
                                        }}
                                        title={String(params.value || '')}
                                    >
                                        {params.value}
                                    </div>
                                );
                            }
                        }))
                    ]}
                    autosizeOnMount
                    autosizeOptions={autosizeOptions}
                    initialState={{
                        density: "compact"
                    }}
                    paginationModel={paginationModel}
                    onPaginationModelChange={handlePaginationModelChange}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    paginationMode="client"
                    autoHeight
                    slots={{
                        toolbar: () => (
                            <CustomToolbar 
                                onRefresh={handleRefresh} 
                                onAutoSize={handleAutoSizeColumns}
                                onFitToPage={handleFitToPage}
                            />
                        ),
                    }}
                    rowSelectionModel={selectedRowId}
                    onRowDoubleClick={(params) => handleDoubleClickRowSelectionChange(params.row)}
                    sx={{
                        boxShadow: 3,
                        border: '0.5px solid rgba(224, 224, 224, 1)',
                        '& .super-app-theme--header': {
                            background: 'rgba(4, 21 ,243, 0.3)',
                            fontWeight: 'bold !important',
                            color: '#102a42',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                        },
                        '& .MuiDataGrid-row': {
                            transition: 'transform 0.3s, box-shadow 0.3s',
                        },
                        '& .MuiDataGrid-row:hover': {
                            boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                            zIndex: 1,
                        },
                        // Style for total rows
                        '& .MuiDataGrid-row:has(> .MuiDataGrid-cell[data-total="true"])': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
                            fontWeight: 'bold',
                        },
                        '& .MuiDataGrid-columnSeparator': {
                            visibility: 'visible',
                            color: 'rgba(0, 0, 0, 0.2)',
                        },
                        '& .MuiDataGrid-columnHeaders .MuiDataGrid-columnSeparator': {
                            color: 'white !important',
                        },
                        '& .MuiDataGrid-cell': {
                            borderRight: '1px solid rgba(224, 224, 224, 0.6)',
                            display: 'flex',
                            alignItems: 'center',
                        },
                        '& .MuiDataGrid-cell:last-child': {
                            borderRight: 'none',
                        },
                        '& .MuiDataGrid-row:nth-of-type(even)': {
                            backgroundColor: 'rgba(0, 0, 0, 0.03)',
                        },
                        '& .MuiDataGrid-row:nth-of-type(even):has(> .MuiDataGrid-cell[data-total="true"])': {
                            backgroundColor: 'rgba(0, 0, 0, 0.04)',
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
                    }}
                />
            </div>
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

export default MuiDataGrid;
