// ums/landingPage-management.js
import React, { useEffect, useState } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { useRouter } from 'next/router';
import UserDropdown from '@/shared/layout-components/page-header/userDropdown';
import fetchMenu from '@/shared/layout-components/sidebar/fetchMenu';
import modulePermissionAssign from '@/shared/ums/modulePermissionAssign';
import ToggleSwitch from '@/shared/layout-components/toggleSwitch/toggleSwitch';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";

const ReportManagement = () => {
    const router = useRouter();
    const reportId = router.query.id;

    const [isClient, setIsClient] = useState(false);
    const [currentUser, setCurrentUser] = useState("");
    const [allData, setAllData] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState("10");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [roleId, setRoleId] = useState(null);
    const [checkboxState, setCheckboxState] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const data = await fetchMenu("dashboardLandingPermissionDisplay", roleId);
                console.log("data menu:", data[0]);
                setAllData(data[1]);
                setColumns(JSON.parse(data[0][0].reportHeaders));
                // setIsClient(true);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [roleId, checkboxState]);

    const handlePageChange = async (values) => { setCurrentPage(values.currentPage); };
    const handleSearchChange = (event) => { setSearchQuery(event.target.value); };
    const filteredData = SearchData(allData, searchQuery);
    const handleFilterChange = async (values) => { console.log(values); };

    const handleUserChange = async (values) => {
        setIsLoading(true);
        // localStorage.setItem('roleId', values.roleId);
        // localStorage.setItem('roleName', values.roleName);
        console.log('Role changed to: ', values.roleId);
        setRoleId(values.roleId);
        setIsLoading(false);
    };

    const handleCheckBox = async (reportTitle, reportId, permission) => {
        try {
            const data = await modulePermissionAssign("dashboardLandingPermissionAssign", roleId, reportId, permission);
            if (data.success) {
                setCheckboxState(prevState => !prevState); // Toggle checkbox state
                setSnackbarOpen(true);
                permission === 1 ? setSnackbarMessage(`${reportTitle} Permission assigned successfully`) : setSnackbarMessage(`${reportTitle} Permission revoked successfully`);
            } else {
                setSnackbarOpen(true);
                setSnackbarMessage("Permission already assigned");
            }
        } catch (error) {
            console.log(error);
            setSnackbarOpen(true);
            setSnackbarMessage("Error occurred while assigning permission");
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const renderSwitchCell = (params) => {
        return (
            <ToggleSwitch
                checked={params.value === 1} // 1 represents "ON" and 0 represents "OFF"
                onChange={(event) => handleCheckBox(params.row.pageName, params.row.pageId, event.target.checked ? 1 : 0)}
            />
        );
    };

    const renderIconCell = (params) => {
        return (
            <i className={`${params.value.includes("ri-4x") ? params.value.replaceAll("ri-4x", "ri-2x") : params.value}`}></i>
        );
    };

    return (
        <div>
            <Seo title="Landing Page Management" />
            <PageHeader
                currentpage="Landing Page Management"
                activepage="Role Permissions"
                mainpage="Landing Page Management"
            />
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarMessage.includes('successfully') ? "success" : "error"} variant="filled" sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div className="box-body">
                    <div className="grid grid-cols-6 p-0 items-center justify-center gap-4">
                        <UserDropdown onUserChange={handleUserChange} />
                        {/* <MultiColorButton id="pdfSubmit" label="Export to PDF" buttonColor="bg-blue-600 hover:bg-blue-500 " onClick={() => exportToPDF(columns, filteredData)} /> */}
                        {/* <MultiColorButton id="excelSubmit" label="Export to XLS" buttonColor="bg-blue-600 hover:bg-blue-500" onClick={() => exportToExcel(columns, filteredData)} /> */}
                        <KeywordSearchBox
                            type="text"
                            id="keywordsearch"
                            name="keywordsearch"
                            className='col-start-5 col-span-2 h-1/3'
                            placeholder="Keyword Search"
                            value={searchQuery}
                            onChange={handleSearchChange}
                        />
                    </div>
                    <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto ">
                        {allData.length > 0 ? (<DataGrid
                            rows={filteredData && filteredData.map((row, index) => ({ id: index, ...row }))} // Add unique id to each row
                            columns={columns && columns.map((col) => ({
                                field: col.field,
                                headerName: col.title,
                                headerClassName: 'super-app-theme--header',
                                flex: 1,
                                filterable: true,
                                renderCell: (params) => {
                                    if (col.field === "isActive") {
                                        return renderSwitchCell(params);
                                    }
                                    if (col.field === "icon") {
                                        return renderIconCell(params);
                                    }
                                    return params.value;
                                }
                            }))}
                            showColumnVerticalBorder
                            pageSize={pageSize}
                            page={currentPage - 1}
                            onPageChange={(params) => handlePageChange({ currentPage: params.page + 1 })}
                            pageSizeOptions={[5, 10, 20, 50, 100]}
                            paginationMode="client"
                            autoHeight
                            slots={{
                                toolbar: GridToolbar,
                            }}
                            slotProps={{
                                toolbar: {
                                    printOptions: { disableToolbarButton: true },
                                    csvOptions: { disableToolbarButton: true },
                                }
                            }}
                            sx={{
                                boxShadow: 2,
                                border: 0,
                                '& .super-app-theme--header': {
                                    backgroundColor: 'rgba(4, 21 ,243, 0.21)',
                                    //color: 'rgba(255, 255, 255, 1)',
                                    fontStyle: 'bold',
                                },
                            }}
                        />) : <h1 className='box-title p-4 select-none'>Please select a Role for managing permissions!</h1>}
                    </div>
                </div>
            </div>
        </div>
    );
};
ReportManagement.layout = "Contentlayout";
export default ReportManagement;
