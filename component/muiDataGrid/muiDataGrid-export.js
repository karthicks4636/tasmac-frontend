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
import ViewDayOutlinedIcon from '@mui/icons-material/ViewDayOutlined';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const CustomToolbar = ({ onRefresh, onView }) => {
    return (
        <GridToolbarContainer>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            <Button onClick={onRefresh} startIcon={<RefreshIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                REFRESH
            </Button>
            <Button onClick={onView} startIcon={<ViewDayOutlinedIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                VIEW
            </Button>
        </GridToolbarContainer>
    );
};

const MuiDataGrid = ({ columns, rows, pageTitle, isRefreshed, onSearch, onViewRowData }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRows, setSelectedRows] = useState([]);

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
    }, [columns, rows, onSearch]);

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
        apiRef.current.autosizeColumns(autosizeOptions);
    };
    const filteredData = SearchData(rows, searchQuery);

    const handleRefresh = () => {
        isRefreshed({ isRefreshed: true });
        apiRef.current.autosizeColumns(autosizeOptions);
    };

    const handleRowSelectionChange = (newSelection) => {
        const selectedRowData = newSelection.map((id) => {
            // Ensure the row is matched by the dynamically assigned id (index + 1)
            return rows[id - 1]; // Since id = index + 1, we adjust by -1 to get the actual row
        });

        setSelectedRows(selectedRowData);
    };

    const handleView = () => {
        if (selectedRows.length > 0) {
            onViewRowData(selectedRows); // Pass the selected row data via a prop
        } else {
            alert("Please select a row to view!");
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
                    rows={filteredData && filteredData.map((row, index) => ({ id: index + 1, ...row }))}
                    columns={columns.map((col) => ({
                        field: col.field,
                        headerName: col.title,
                        type: col.type ? col.type : 'string',
                        headerClassName: 'super-app-theme--header',
                        filterable: true,
                        ...(col.type === 'date' && {
                            valueGetter: (params) => new Date(params),
                        }),
                        ...(col.type === 'datetime' && {
                            valueGetter: (params) => params ? new Date(params).toISOString().split('.')[0].replace('T', ' ') : null,
                        }),
                    }))}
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
                        toolbar: () => <CustomToolbar onRefresh={handleRefresh} onView={handleView} />,
                    }}
                    // checkboxSelection 
                    onRowSelectionModelChange={handleRowSelectionChange}
                    // disableRowSelectionOnClick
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
        </div>
    );
};

export default MuiDataGrid;
