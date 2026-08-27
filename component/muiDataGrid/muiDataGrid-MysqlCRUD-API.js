import React, { useEffect, useState } from 'react';
import {
    DataGrid,
    useGridApiRef,
    GridToolbarContainer,
    GridToolbarColumnsButton,
    GridToolbarFilterButton,
    GridToolbarDensitySelector
} from '@mui/x-data-grid';
import { exportToExcel } from "@/component/exportToFile/exportToExcel";
import { exportToPDF } from "@/component/exportToFile/exportToPdf";
import { exportToPDFLandscape } from '@/component/exportToFile/exportToPdf-landscape';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import SearchData from "@/component/searchFunction";
import MultiColorButton from "@/component/multicolorButton";
import Button from "@mui/material/Button";
import RefreshIcon from '@mui/icons-material/Refresh';
import AddIcon from '@mui/icons-material/Add';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import VisibilityIcon from '@mui/icons-material/Visibility';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import CreateForm from '@/component/muiDataGrid/createForm'; // Import the CreateForm component
import EditForm from '@/component/muiDataGrid/editForm'; // Import the EditForm component
import DeleteForm from '@/component/muiDataGrid/deleteForm'; // Import the DeleteForm component

const CustomToolbar = ({ onRefresh, onCreate, disableCreateButton }) => (
    <GridToolbarContainer className="flex justify-between p-2">
        <div>
            <GridToolbarColumnsButton />
            <GridToolbarFilterButton />
            <GridToolbarDensitySelector />
            <Button onClick={onRefresh} startIcon={<RefreshIcon />} className="bg-white hover:bg-blue-100 text-blue-500 py-1 px-3 rounded">
                REFRESH
            </Button>
        </div>
        <div className="flex gap-3">
            {!disableCreateButton && ( // Conditionally render the Create button
                <Button onClick={onCreate} startIcon={<AddIcon />} variant="contained" color="primary">
                    Create
                </Button>
            )}
        </div>
    </GridToolbarContainer>
);

const MuiDataGridCRUDApi = ({ columns, rows, pageTitle, isRefreshed, onSearch, isButtonVisible, disableCreateButton }) => {
    const apiRef = useGridApiRef();
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedRow, setSelectedRow] = useState(null);
    const [openModal, setOpenModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({});
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [openEditModal, setOpenEditModal] = useState(false); // State for EditForm modal
    const [openDeleteModal, setOpenDeleteModal] = useState(false); // State for DeleteForm modal
    const [editApiId, setEditApiId] = useState(null); // State to store the API ID for editing
    const [deleteApiId, setDeleteApiId] = useState(null); // State to store the API ID for deletion

    const handleSearchChange = (event) => {
        setSearchQuery(event.target.value);
    };

    const autosizeColumns = () => {
        if (apiRef.current) {
            apiRef.current.autosizeColumns({
                includeOutliers: true,
                includeHeaders: true,
                expand: true,
            });
        }
    };

    const filteredData = SearchData(rows, searchQuery);
    const rows1 = filteredData.map((row, index) => ({ id: index + 1, ...row }));

    const handleRefresh = async () => {
        // Trigger the refresh operation
        await isRefreshed({ isRefreshed: true }); // Assuming isRefreshed returns a promise
    
        // Autosize columns after refresh
        autosizeColumns();
    
        // Explicitly set density to "compact" after refresh
        if (apiRef.current) {
            apiRef.current.setDensity('compact');
        }
    };

    const handleView = (rowData) => {
        setSelectedRow(rowData);
        setOpenModal(true);
        setEditMode(false);
    };

    const handleEdit = (rowData) => {
        setEditApiId(rowData.apiId); // Set the API ID for editing
        setOpenEditModal(true); // Open the EditForm modal
    };

    const handleDelete = (rowData) => {
        setDeleteApiId(rowData.apiId); // Set the API ID for deletion
        setOpenDeleteModal(true); // Open the DeleteForm modal
    };

    const handleCloseModal = () => {
        setOpenModal(false);
        setSelectedRow(null);
    };

    const handleInputChange = (key, value) => {
        setFormData((prev) => ({ ...prev, [key]: value }));
    };

    const handleCreate = () => {
        setOpenCreateModal(true);
    };

    const handleCreateSubmit = () => {
        setOpenCreateModal(false);
    };

    const handleDeleteSuccess = () => {
        // Refresh the data grid after successful deletion
        handleRefresh();
    };

    // Auto-adjust columns on mount and when rows or columns change
    useEffect(() => {
        autosizeColumns();
    }, [rows, columns]);

    return (
        <div className="box-body p-4">
            <div className="flex p-2 justify-between gap-4 flex-wrap items-center mb-4">
                <div className="flex gap-4 flex-1 flex-wrap">
                    {(!isButtonVisible || isButtonVisible === 0) && (
                        <MultiColorButton
                            className="flex-2"
                            disabled={!filteredData.length}
                            id="pdfSubmit"
                            label="Export to PDF"
                            buttonColor="bg-blue-600 hover:bg-blue-500"
                            onClick={() => columns.length > 4 ? exportToPDFLandscape(columns, rows1, pageTitle) : exportToPDF(columns, rows1, pageTitle)}
                        />
                    )}
                    <MultiColorButton
                        className="flex-2"
                        disabled={!filteredData.length}
                        id="excelSubmit"
                        label="Export to XLS"
                        buttonColor="bg-blue-600 hover:bg-blue-500"
                        onClick={() => exportToExcel(columns, rows1, pageTitle)}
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
                            field: 'actions',
                            headerName: 'Actions',
                            width: 100, // Reduced width for actions column
                            headerClassName: 'super-app-theme--header',
                            renderCell: (params) => (
                                <div className="flex gap-2">
                                    <VisibilityIcon onClick={() => handleView(params.row)} className="cursor-pointer text-blue-600 hover:text-blue-800" />
                                    <EditIcon onClick={() => handleEdit(params.row)} className="cursor-pointer text-green-600 hover:text-green-800" />
                                    <DeleteIcon onClick={() => handleDelete(params.row)} className="cursor-pointer text-red-600 hover:text-red-800" />
                                </div>
                            ),
                        },
                        ...columns.map((col) => ({
                            ...col,
                            headerClassName: 'super-app-theme--header',
                            flex: 1, // Enable flex to allow columns to auto-adjust
                        })),
                    ]}
                    autosizeOnMount
                    autosizeOptions={{
                        includeOutliers: true,
                        includeHeaders: true,
                        expand: true,
                    }}
                    initialState={{
                        pagination: {
                            paginationModel: { pageSize: 20, page: 0 },
                        },
                        density: "compact", // Set density to compact
                    }}
                    pageSizeOptions={[5, 10, 20, 50, 100]}
                    paginationMode="client"
                    autoHeight // Enable autoHeight to fit the grid height to its content
                    slots={{
                        toolbar: () => (
                            <CustomToolbar
                                onRefresh={handleRefresh}
                                onCreate={handleCreate}
                                disableCreateButton={disableCreateButton} // Pass the prop to CustomToolbar
                            />
                        ),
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
                        },
                        "& .MuiDataGrid-cell": {
                            padding: "4px 8px", // Reduce cell padding for compactness
                        },
                    }}
                />
            </div>

            {/* View/Edit Modal */}
            <Dialog open={openModal} onClose={handleCloseModal} PaperProps={{ style: { width: '600px', maxWidth: '90%' } }}>
                <DialogTitle>{editMode ? 'Edit Data' : 'View Data'}</DialogTitle>
                <DialogContent className="p-5 max-h-96 overflow-y-auto">
                    {selectedRow && (
                        <div className="space-y-4 mt-4">
                            {Object.entries(selectedRow).map(([key, value]) => (
                                <TextField
                                    key={key}
                                    id={key}
                                    label={key}
                                    value={editMode ? formData[key] : value}
                                    onChange={(e) => handleInputChange(key, e.target.value)}
                                    disabled={!editMode}
                                    fullWidth
                                    variant="outlined"
                                    margin="dense"
                                />
                            ))}
                        </div>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseModal} color="primary">Close</Button>
                </DialogActions>
            </Dialog>

            {/* Create Modal */}
            <Dialog open={openCreateModal} onClose={() => setOpenCreateModal(false)} PaperProps={{ style: { width: '600px', maxWidth: '90%' } }}>
                <DialogTitle>Create New Entry</DialogTitle>
                <DialogContent className="p-5 max-h-96 overflow-y-auto">
                <CreateForm onClose={() => setOpenCreateModal(false)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenCreateModal(false)} color="primary">Close</Button>
                </DialogActions>
            </Dialog>

            {/* Edit Modal */}
            <Dialog open={openEditModal} onClose={() => setOpenEditModal(false)} PaperProps={{ style: { width: '600px', maxWidth: '90%' } }}>
                <DialogTitle>Edit Entry</DialogTitle>
                <DialogContent className="p-5 max-h-96 overflow-y-auto">
                    <EditForm apiId={editApiId} onClose={() => setOpenEditModal(false)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenEditModal(false)} color="primary">Close</Button>
                </DialogActions>
            </Dialog>

            {/* Delete Modal */}
            <Dialog open={openDeleteModal} onClose={() => setOpenDeleteModal(false)} PaperProps={{ style: { width: '600px', maxWidth: '90%' } }}>
                <DialogTitle>Delete Entry</DialogTitle>
                <DialogContent className="p-5 max-h-96 overflow-y-auto">
                    <DeleteForm apiId={deleteApiId} onClose={() => setOpenDeleteModal(false)} onDeleteSuccess={handleDeleteSuccess} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDeleteModal(false)} color="primary">Close</Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default MuiDataGridCRUDApi;
