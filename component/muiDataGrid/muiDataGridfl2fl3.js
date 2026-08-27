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
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { IconButton, Tooltip, Box, alpha, useTheme } from '@mui/material';

// Custom Toolbar Component with performance optimizations
const CustomToolbar = React.memo(({ onRefresh, onAutoSize, onFitToPage }) => {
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
});

CustomToolbar.displayName = 'CustomToolbar';

// Columns that should have totals calculated
const TOTAL_CALCULATION_COLUMNS = ['quantity', 'bottles', 'amount'];

// Function to check if a row is a "Total" row
const isTotalRow = (row) => {
    if (!row) return false;
    
    // Check if the row has a total identifier in any string field
    const totalIdentifiers = ['total', 'grand total', 'sum', 'subtotal', 'total amount'];
    
    // Also check if the id starts with "total_" (our generated total rows)
    if (row.id && typeof row.id === 'string' && row.id.startsWith('total_')) {
        return true;
    }
    
    return Object.keys(row).some(key => {
        const value = row[key];
        if (typeof value === 'string') {
            const lowerValue = value.toLowerCase().trim();
            return totalIdentifiers.some(identifier => lowerValue.includes(identifier));
        }
        return false;
    });
};

// Function to compute the total row based on filtered data for specific columns only
const computeTotalRow = (columns, rows) => {
    const totals = {};

    columns.forEach((column) => {
        // Skip view and actions columns
        if (column.field === 'view' || column.field === 'actions') return;
        
        // Check if this column should have totals
        const shouldCalculateTotal = TOTAL_CALCULATION_COLUMNS.includes(column.field);
        
        if (!shouldCalculateTotal) {
            totals[column.field] = '-';
            return;
        }

        const isNumeric = rows.some((row) => {
            if (isTotalRow(row)) return false;
            const value = row[column.field]?.toString().replace(/,/g, "");
            return !isNaN(parseFloat(value)) && isFinite(value);
        });

        if (isNumeric) {
            totals[column.field] = rows.reduce((sum, row) => {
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

// Helper function to extract numeric value from string with commas and currency symbols
const extractNumericValue = (value) => {
    if (value === null || value === undefined || value === '' || value === '-') return 0;
    
    const strValue = String(value);
    const cleanValue = strValue.replace(/[^\d.-]/g, '');
    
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
    if (isButtonVisible !== 0 && isButtonVisible !== null && isButtonVisible !== undefined) {
        return false;
    }
    
    const hasHiddenPdfColumn = columns.some(column => column.showPdf === false);
    return !hasHiddenPdfColumn;
};

// Function to detect if a column contains numeric data
const isColumnNumeric = (rows, field) => {
    if (!rows.length) return false;
    
    const nonTotalRows = rows.filter(row => !isTotalRow(row));
    if (!nonTotalRows.length) return false;
    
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
    
    return numericCount / sampleSize >= 0.3;
};

const MuiDataGrid = ({ 
    columns, 
    rows, 
    pageTitle, 
    isRefreshed, 
    onSearch, 
    isButtonVisible,
    onEdit,      // Callback for edit action
    onDelete,    // Callback for delete action
    showActions = true, // Whether to show action buttons
    actionColumnWidth = 120, // Width of actions column
    getRowId // Custom function to get row ID for actions
}) => {
    const theme = useTheme();
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const gridContainerRef = useRef(null);
    const [selectedRows, setSelectedRows] = useState([]);
    const [selectedRowId, setSelectedRowId] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [paginationModel, setPaginationModel] = useState({ page: 0, pageSize: 10 });
    const [isInitialized, setIsInitialized] = useState(false);

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    // Memoized action column configuration
    const actionColumn = useMemo(() => {
        if (!showActions) return null;
        
        return {
            field: 'actions',
            headerName: 'Actions',
            width: actionColumnWidth,
            sortable: false,
            filterable: false,
            headerAlign: 'center',
            align: 'center',
            renderCell: (params) => {
                // Don't show actions for total rows
                if (isTotalRow(params.row)) {
                    return null;
                }
                
                return (
                    <Box sx={{ 
                        display: 'flex', 
                        gap: 1, 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        height: '100%'
                    }}>
                        <Tooltip title="Edit Record" arrow>
                            <IconButton
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (onEdit) {
                                        onEdit(params.row);
                                    }
                                }}
                                sx={{
                                    color: theme.palette.primary.main,
                                    '&:hover': {
                                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                                        transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s'
                                }}
                            >
                                <EditIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete Record" arrow>
                            <IconButton
                                size="small"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (onDelete) {
                                        onDelete(params.row);
                                    }
                                }}
                                sx={{
                                    color: theme.palette.error.main,
                                    '&:hover': {
                                        backgroundColor: alpha(theme.palette.error.main, 0.1),
                                        transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s'
                                }}
                            >
                                <DeleteIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                );
            }
        };
    }, [showActions, actionColumnWidth, onEdit, onDelete, theme]);

    // Add ID to columns if not available
    const serializedColumns = useMemo(() => {
        const hasIdField = columns.some(col => col.field === 'id');
        let baseColumns = hasIdField ? columns : [{ field: 'id', headerName: 'Sr. No.', showTotal: false }, ...columns];
        
        // Add view column with proper header name
        const viewColumn = {
            field: 'view',
            headerName: 'View',
            width: 80,
            minWidth: 80,
            maxWidth: 80,
            headerAlign: 'center',
            align: 'center',
            sortable: false,
            filterable: false,
            renderCell: (params) => (
                <IconButton
                    size="small"
                    onClick={(e) => {
                        e.stopPropagation();
                        handleDoubleClickRowSelectionChange(params.row);
                    }}
                    sx={{
                        color: theme.palette.info.main,
                        '&:hover': {
                            backgroundColor: alpha(theme.palette.info.main, 0.1),
                            transform: 'scale(1.1)'
                        },
                        transition: 'all 0.2s'
                    }}
                >
                    <VisibilityIcon fontSize="small" />
                </IconButton>
            )
        };
        
        // Add action column with fixed width
        let allColumns = [viewColumn, ...baseColumns];
        
        if (actionColumn) {
            allColumns.push({
                ...actionColumn,
                minWidth: actionColumnWidth,
                maxWidth: actionColumnWidth
            });
        }
        
        return allColumns;
    }, [columns, actionColumn, theme, actionColumnWidth]);

    // Check if PDF button should be shown
    const showPdfButton = useMemo(() => {
        return shouldShowPdfButton(serializedColumns, isButtonVisible);
    }, [serializedColumns, isButtonVisible]);

    // Memoized search and filter function
    const filterData = useCallback((data, query) => {
        if (!query.trim()) return data;
        
        const nonTotalRows = data.filter(row => !isTotalRow(row));
        const totalRows = data.filter(row => isTotalRow(row));
        
        const searchedNonTotalRows = SearchData(nonTotalRows, query);
        
        return [...searchedNonTotalRows, ...totalRows];
    }, []);

    // Filter data based on search query with memoization
    const filteredData = useMemo(() => {
        return filterData(rows, searchQuery);
    }, [rows, searchQuery, filterData]);

    // Calculate total row based on filtered data (excluding existing total rows)
    const totalRow = useMemo(() => {
        const nonTotalRows = filteredData.filter(row => !isTotalRow(row));
        return computeTotalRow(serializedColumns, nonTotalRows);
    }, [serializedColumns, filteredData]);

    // Format and prepare all rows with correct serial numbers and total
    const allRows = useMemo(() => {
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

        let allRowsArray = [...formattedRows];
        
        // Add existing total rows (from API)
        existingTotalRows.forEach((totalRow, index) => {
            const formattedTotalRow = { 
                ...totalRow, 
                id: `total_existing_${index}`,
            };
            allRowsArray.push(formattedTotalRow);
        });

        // Add calculated total row
        const hasCalculatedTotal = Object.keys(totalRow).length > 0;
        
        if (hasCalculatedTotal && formattedRows.length > 0) {
            const finalTotalRow = { ...totalRow, id: 'total_calculated' };
            allRowsArray.push(finalTotalRow);
        }

        return allRowsArray;
    }, [filteredData, serializedColumns, totalRow]);

    // Calculate row count excluding total rows for pagination
    const rowCount = useMemo(() => {
        return allRows.filter(row => !isTotalRow(row)).length;
    }, [allRows]);

    // Auto-adjust columns to fill the entire table width
    const adjustColumnsToFit = useCallback(() => {
        if (!gridContainerRef.current || !apiRef.current) return;
        
        // Get the actual container width
        const containerWidth = gridContainerRef.current.offsetWidth;
        
        // Fixed width columns
        const VIEW_COLUMN_WIDTH = 80;
        const ACTION_COLUMN_WIDTH = showActions ? actionColumnWidth : 0;
        const FIXED_COLUMNS_WIDTH = VIEW_COLUMN_WIDTH + ACTION_COLUMN_WIDTH;
        
        // Get all data columns (excluding view and actions)
        const dataColumns = serializedColumns.filter(col => 
            col.field !== 'view' && col.field !== 'actions'
        );
        
        if (dataColumns.length === 0) return;
        
        // Calculate available width for data columns
        const availableWidth = containerWidth - FIXED_COLUMNS_WIDTH - 40; // 40px for padding and scrollbar
        
        // Calculate ideal width per column
        let idealWidth = Math.floor(availableWidth / dataColumns.length);
        
        // Apply min/max constraints
        const MIN_COLUMN_WIDTH = 100;
        const MAX_COLUMN_WIDTH = 300;
        
        if (idealWidth < MIN_COLUMN_WIDTH) {
            idealWidth = MIN_COLUMN_WIDTH;
        } else if (idealWidth > MAX_COLUMN_WIDTH) {
            idealWidth = MAX_COLUMN_WIDTH;
        }
        
        // Set widths for each data column
        dataColumns.forEach(col => {
            let columnWidth = idealWidth;
            
            // Check for custom width preferences
            if (col.minWidth && col.minWidth > columnWidth) columnWidth = col.minWidth;
            if (col.maxWidth && col.maxWidth < columnWidth) columnWidth = col.maxWidth;
            if (col.width && typeof col.width === 'number' && col.width !== 'auto') {
                columnWidth = Math.min(col.width, MAX_COLUMN_WIDTH);
            }
            
            apiRef.current.setColumnWidth(col.field, columnWidth);
        });
        
        // Set fixed widths for view and action columns
        apiRef.current.setColumnWidth('view', VIEW_COLUMN_WIDTH);
        if (showActions) {
            apiRef.current.setColumnWidth('actions', ACTION_COLUMN_WIDTH);
        }
        
    }, [apiRef, serializedColumns, showActions, actionColumnWidth]);

    // Handle window resize with debounce
    useEffect(() => {
        let resizeTimeout;
        
        const handleResize = () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                adjustColumnsToFit();
            }, 200);
        };
        
        window.addEventListener('resize', handleResize);
        
        return () => {
            window.removeEventListener('resize', handleResize);
            clearTimeout(resizeTimeout);
        };
    }, [adjustColumnsToFit]);

    // Adjust columns when data loads and component mounts
    useEffect(() => {
        if (allRows.length > 0 && apiRef.current && !isInitialized) {
            // Initial adjustment after a short delay to ensure DOM is ready
            const timer = setTimeout(() => {
                adjustColumnsToFit();
                setIsInitialized(true);
            }, 300);
            
            return () => clearTimeout(timer);
        }
    }, [allRows.length, apiRef, adjustColumnsToFit, isInitialized]);

    // Re-adjust when columns change
    useEffect(() => {
        if (isInitialized && serializedColumns.length > 0) {
            adjustColumnsToFit();
        }
    }, [serializedColumns, isInitialized, adjustColumnsToFit]);

    // Handle double-click row selection
    const handleDoubleClickRowSelectionChange = useCallback((row) => {
        setSelectedRows([row]);
        setSelectedRowId([row.id]);
        setIsModalOpen(true);
    }, []);

    // Optimized column definitions for DataGrid
    const dataGridColumns = useMemo(() => {
        return serializedColumns.map((col) => {
            // Check if this column should have total highlighting
            const isTotalColumn = TOTAL_CALCULATION_COLUMNS.includes(col.field);
            
            return {
                field: col.field,
                headerName: col.headerName || col.title,
                type: col.type || 'string',
                headerClassName: 'super-app-theme--header',
                filterable: true,
                sortable: col.field !== 'id' && col.field !== 'actions' && col.field !== 'view',
                resizable: true,
                minWidth: col.minWidth || (col.field === 'view' ? 80 : col.field === 'actions' ? actionColumnWidth : 100),
                maxWidth: col.maxWidth || (col.field === 'view' ? 80 : col.field === 'actions' ? actionColumnWidth : 400),
                width: col.width,
                flex: col.field === 'view' || col.field === 'actions' ? undefined : 1,
                align: col.align || 'left',
                headerAlign: col.headerAlign || 'left',
                sortComparator: (col.type === 'number' || isColumnNumeric(allRows.filter(row => !isTotalRow(row)), col.field)) 
                    ? numericComparator 
                    : undefined,
                renderCell: col.renderCell || ((params) => {
                    const isTotal = isTotalRow(params.row);
                    
                    // For total rows
                    if (isTotal) {
                        // For the first data column (id or first column), show "Total"
                        if (col.field === 'id' || (col.field === serializedColumns.find(c => c.field !== 'view' && c.field !== 'actions')?.field)) {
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
                                    Total
                                </div>
                            );
                        }
                        
                        // For non-total columns, show dash
                        if (!isTotalColumn && col.field !== 'view' && col.field !== 'actions') {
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
                                        backgroundColor: 'rgba(0, 0, 0, 0.04)',
                                        textAlign: 'center'
                                    }}
                                >
                                    -
                                </div>
                            );
                        }
                        
                        // For total calculation columns, show the calculated value
                        if (isTotalColumn) {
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
                                    title={String(params.value || '')}
                                >
                                    {params.value}
                                </div>
                            );
                        }
                        
                        // For view and actions columns on total row - return empty
                        if (col.field === 'view' || col.field === 'actions') {
                            return null;
                        }
                    }
                    
                    // Regular row rendering
                    return (
                        <div 
                            style={{ 
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                width: '100%',
                                padding: '0 8px',
                                lineHeight: '52px',
                                fontWeight: 'normal'
                            }}
                            title={String(params.value || '')}
                        >
                            {params.value}
                        </div>
                    );
                })
            };
        });
    }, [serializedColumns, allRows, actionColumnWidth]);

    // Handle refresh
    const handleRefresh = useCallback(() => {
        if (isRefreshed) {
            isRefreshed({ isRefreshed: true });
        }
        setTimeout(() => adjustColumnsToFit(), 100);
    }, [isRefreshed, adjustColumnsToFit]);

    // Handle search query change
    const handleSearchChange = useCallback((event) => {
        setSearchQuery(event.target.value);
    }, []);

    // Handle pagination model changes
    const handlePaginationModelChange = useCallback((newModel) => {
        setPaginationModel(newModel);
    }, []);

    // Handle auto-size columns (legacy method)
    const handleAutoSizeColumns = useCallback(() => {
        apiRef.current?.autosizeColumns(autosizeOptions);
        setTimeout(() => adjustColumnsToFit(), 100);
    }, [apiRef, adjustColumnsToFit]);

    // Handle fit to page
    const handleFitToPage = useCallback(() => {
        adjustColumnsToFit();
    }, [adjustColumnsToFit]);

    // Handle visibility change
    const handleVisibilityChange = useCallback(() => {
        setTimeout(() => adjustColumnsToFit(), 100);
    }, [adjustColumnsToFit]);

    // Handle modal close
    const handleCloseModal = useCallback(() => {
        setIsModalOpen(false);
        setTimeout(() => adjustColumnsToFit(), 100);
    }, [adjustColumnsToFit]);

    // Export handlers with useCallback
    const handleExportPDF = useCallback(() => {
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
    }, [apiRef, serializedColumns, pageTitle]);

    const handleExportExcel = useCallback(() => {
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
    }, [apiRef, serializedColumns, pageTitle]);

    // Memoize the entire DataGrid component
    const dataGridComponent = useMemo(() => (
        <DataGrid
            key={`${JSON.stringify(columns)}-${searchQuery}`}
            apiRef={apiRef}
            rows={allRows}
            rowCount={rowCount}
            getRowId={(row) => row.id}
            columns={dataGridColumns}
            autosizeOnMount={false}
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
            onRowDoubleClick={(params) => handleDoubleClickRowSelectionChange(params.row)}
            sx={{
                width: '100%',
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
                '& .MuiDataGrid-main': {
                    width: '100%',
                },
                '& .MuiDataGrid-virtualScroller': {
                    width: '100%',
                },
                '& .MuiDataGrid-row': {
                    transition: 'transform 0.3s, box-shadow 0.3s',
                    width: '100%',
                },
                '& .MuiDataGrid-row.MuiDataGrid-row--total': {
                    fontWeight: 'bold !important',
                    backgroundColor: 'rgba(0, 0, 0, 0.04) !important',
                },
                '& .MuiDataGrid-row:hover': {
                    boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
                    zIndex: 1,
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
    ), [
        allRows, 
        rowCount, 
        dataGridColumns, 
        paginationModel, 
        handlePaginationModelChange,
        handleRefresh,
        handleAutoSizeColumns,
        handleFitToPage,
        handleDoubleClickRowSelectionChange,
        searchQuery,
        columns
    ]);

    return (
        <div
            className="box-body"
            ref={gridContainerRef}
            style={{ 
                animation: "fadeIn 0.1s", 
                width: '100%',
                overflowX: 'auto'
            }}
            onAnimationStart={handleVisibilityChange}
        >
            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">
                <div className="flex gap-4 flex-1 flex-wrap">
                    {showPdfButton && (
                        <MultiColorButton
                            className="flex-2"
                            disabled={!filteredData.length}
                            id="pdfSubmit"
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={handleExportPDF}
                        />
                    )}
                    <MultiColorButton
                        className="flex-2"
                        disabled={!filteredData.length}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={handleExportExcel}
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
            <div className="table-bordered rounded-sm" style={{ width: '100%', overflowX: 'auto' }}>
                {dataGridComponent}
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

// Memoize the entire component to prevent unnecessary re-renders
export default React.memo(MuiDataGrid);
