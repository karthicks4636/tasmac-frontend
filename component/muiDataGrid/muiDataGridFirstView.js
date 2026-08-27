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

const MuiDataGridViewFirstCol = ({ columns, rows, pageTitle, isRefreshed, onSearch, isButtonVisible }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [resizeCount, setResizeCount] = useState(0); // Track resize events
    const [selectedRow, setSelectedRow] = useState(null); // State for selected row
    const [openModal, setOpenModal] = useState(false); // Modal visibility state

    const autosizeOptions = {
        includeOutliers: true,
        includeHeaders: true,
        expand: true,
    };

    // Update `resizeCount` state on screen resize
    useEffect(() => {
        const handleResize = () => {
            setResizeCount((prev) => prev + 1);
        };

        window.addEventListener('resize', handleResize);

        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    // Function to autosize columns
    const autosizeColumns = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns(autosizeOptions);
        }
    };

    // Trigger column autosizing whenever `resizeCount` changes
    useEffect(() => {
        // console.log('Column autosizing triggered:', resizeCount);
        const timeoutId = setTimeout(() => {
            autosizeColumns();
        }, 100); // Add a slight delay to allow layout adjustments

        return () => clearTimeout(timeoutId);
    }, [resizeCount, columns, rows, onSearch]); // Re-trigger on resize or data change

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        apiRef.current.autosizeColumns(autosizeOptions);
    };
    const filteredData = SearchData(rows, searchQuery);
    const rows1 = filteredData.map((row, index) => ({ id: index + 1, ...row }));

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    // Handle View Button Click
    const handleViewRedirect = (rowData) => {
        setSelectedRow(rowData); // Store row data in state
        setOpenModal(true); // Open the modal
    };

    const handleCloseModal = () => {
        setOpenModal(false); // Close the modal
        setSelectedRow(null); // Clear selected row data
    };
    function formatKey(key) {
      
        return key
            /* .replace(/([A-Z])/g, ' $1')  */ 
            .charAt(0).toUpperCase() + key.slice(1).toLowerCase();
    }

    return (
        <div className="box-body">
            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">
                <div className="flex gap-4 flex-1 flex-wrap">
                    {isButtonVisible === 0 || isButtonVisible === null || isButtonVisible === undefined ? (
                        <MultiColorButton
                            className="flex-2"
                            disabled={filteredData?.length ? false : true}
                            id="pdfSubmit"
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={() => columns?.length > 4 ? exportToPDFLandscape(columns, rows1, pageTitle || "Pdf report") : exportToPDF(columns, rows1, pageTitle)}
                        />)
                        : null
                    }
                    <MultiColorButton
                        className="flex-2"
                        disabled={filteredData?.length ? false : true}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => exportToExcel(columns, rows1, pageTitle)} />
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
                        id: index + 1,  // Ensure each row has a unique ID       
                        sno: index + 1, // Serial number for the row
                        ...row
                    }))}
                    columns={[
                        {
                            field: 'view',
                            headerName: 'View',
                            width: 20,
                            headerClassName: 'super-app-theme--header',
                            renderCell: (params) => (
                                <VisibilityIcon
                                    variant="contained"
                                    color="primary"
                                    onClick={() => handleViewRedirect(params.row)}
                                // Use the row data to redirect
                                />
                            ),
                        },
                        {
                            field: 'sno', // Field name for serial number     
                            headerName: 'SNo', // Column header      
                            width: 40, // Adjust width as needed     
                            align: 'center', // Align the serial number to the center  
                            headerClassName: 'super-app-theme--header',
                        },
                        ...columns.map((col) => ({
                            field: col.field,
                            headerName: col.title,
                            type: col.type || 'string',
                            headerClassName: 'super-app-theme--header',
                            filterable: true
                        })),
                    ]}
                    autosizeOnMount
                    autosizeOptions={autosizeOptions}
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 20, page: 0 },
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
                        "& .MuiDataGrid-columnHeaderTitle": {
                            whiteSpace: "normal",
                            lineHeight: "normal",
                            paddingY: "4px",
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
            <Dialog open={openModal} onClose={handleCloseModal}
                PaperProps={{
                    style: {
                        width: '1000px',
                        maxWidth: '90%',
                    },
                }}>
                <DialogTitle sx={{ backgroundColor: '#1E90FF', color: 'white', mb: 4 }}>
                    {pageTitle}
                </DialogTitle>
                <DialogContent className="p-6 max-h-96 overflow-y-auto">
                    {selectedRow && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {Object.entries(selectedRow)
                                .slice(2) 
                                .map(([key, value], index) => (
                                    <div
                                        key={key}
                                        className="flex flex-col gap-1 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                                    >
                                        <div className="text-base text-gray-900 font-normal break-words">
                                            <span className="font-semibold text-gray-600 tracking-wide">
                                                {formatKey(key)}: </span>
                                            {value || <span className="text-gray-400 italic">Empty</span>}
                                        </div>
                                    </div>
                                ))}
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
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default MuiDataGridViewFirstCol;