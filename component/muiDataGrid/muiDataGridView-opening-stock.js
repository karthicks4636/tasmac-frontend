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
import { useRouter } from 'next/router'; // Add this to handle routing
import VisibilityIcon from '@mui/icons-material/Visibility';
import LaunchIcon from '@mui/icons-material/Launch';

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

const MuiDataGridOpeningtock = ({ columns, rows, pageTitle, isRefreshed, onSearch }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [resizeCount, setResizeCount] = useState(0); // Track resize events
    const [selectedRow, setSelectedRow] = useState(null); // State for selected row
    const [openModal, setOpenModal] = useState(false); // Modal visibility state
    const router = useRouter(); // Initialize router
    const [selectedVerificationId, setSelectedVerificationId] = useState(0);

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
        const timeoutId = setTimeout(() => {
            autosizeColumns();
        }, 100);

        return () => clearTimeout(timeoutId);
    }, [resizeCount, columns, rows, onSearch]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        apiRef.current.autosizeColumns(autosizeOptions);
    };
    const filteredData = SearchData(rows, searchQuery);

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    // Handle View Button Click
    const handleViewClick = (rowData) => {
        setSelectedRow(rowData); // Store row data in state
        setOpenModal(true); // Open the modal
    };

    // Handle Modal Close
    const handleCloseModal = () => {
        setOpenModal(false); // Close the modal
    };

    // Handle View route navigation (You should adapt this for your specific use case)
    const handleViewRedirect = (rowData) => {
        const verificationId = rowData.verficationId;
        const defaultSelectedValue = rowData.shopNo
            ? rowData.shopNo.split('-')[0]   // For shopNo, get the first part before the hyphen
            : rowData.depotId
                ? rowData.depotId.split('-')[0] : '';
        if (rowData.shopNo) {
            // Route to report-266 with shopNo
            router.push(`/dashboard/stock/rv-stock-verification/report-266/?verificationId=${verificationId}&shopNo=${defaultSelectedValue}`);
        } else if (rowData.depotId) {

            router.push(`/dashboard/stock/depot-stock-verification/report-268/?verificationId=${verificationId}&depotId=${defaultSelectedValue}`);
        }
    };

    const handleViewRedirect2 = (rowData) => {
        console.log("rowData:", rowData);
        const verificationId = rowData.verificationId;
        const shopNo = rowData.shopName;
        if (verificationId) {
            // router.push(`/dashboard/stock/rv-stock-verification/report-47/?verificationId=${verificationId}&shopNo=${shopNo}`);
            router.push(`/dashboard/stock/rv-opening-stock/report-47/?verificationId=${verificationId}&shopNo=${shopNo}`);
        }
    };

    return (
        <div className="box-body">
            <div className="flex p-0 justify-between gap-4 flex-wrap items-center mb-2">
                <div className="flex gap-4 flex-1 flex-wrap">
                    <MultiColorButton
                        className="flex-2"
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
                        onClick={() => exportToExcel(columns, rows, pageTitle)} />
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
                    columns={[{
                        field: 'sno', // Field name for serial number     
                        headerName: 'SNo', // Column header      
                        width: 100, // Adjust width as needed     
                        align: 'center', // Align the serial number to the center  
                        headerClassName: 'super-app-theme--header',
                    },
                    ...columns.map((col) =>
                    ({
                        field: col.field, headerName: col.title, type: col.type || 'string', headerClassName: 'super-app-theme--header',
                        filterable: true,
                    })),
                    // {
                    //     field: 'view',
                    //     headerName: 'View Details',
                    //     width: 100,
                    //     headerClassName: 'super-app-theme--header',
                    //     renderCell: (params) => (
                    //         <VisibilityIcon
                    //             variant="contained"
                    //             color="primary"
                    //             onClick={() => handleViewRedirect(params.row)}
                    //         // Use the row data to redirect
                    //         />

                    //     ),
                    // },
                    {
                        field: 'verify',
                        headerName: 'Verify Details',
                        width: 100,
                        headerClassName: 'super-app-theme--header',
                        renderCell: (params) => (
                            <LaunchIcon
                                variant="contained"
                                color="primary"
                                onClick={() => handleViewRedirect2(params.row)}
                            // Use the row data to redirect
                            />

                        ),
                    }
                    ]}
                    autosizeOnMount
                    autosizeOptions={autosizeOptions}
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
            {openModal && selectedRow && (
                <div className="modal">
                    <div className="modal-content">
                        <h2>Row Details</h2>
                        <p>ID: {selectedRow.id}</p>
                        <p>Name: {selectedRow.name}</p>
                        {/* Display more details as needed */}
                        <Button onClick={handleCloseModal} color="secondary">
                            Close
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MuiDataGridOpeningtock;
