// ums/module-management.js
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
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchdashboardGetAllRoles from '@/shared/fetch-apis/dashboardGetAllRoles';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';

const ModuleManagement = () => {
    const router = useRouter();
    const reportId = router.query.id;

    const [isClient, setIsClient] = useState(false);
    const [currentUser, setCurrentUser] = useState("");
    const [allData, setAllData] = useState([]);
    const [chartData, setChartData] = useState({});
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState("10");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [roleList, setRoleList] = useState([]);
    const [roleId, setRoleId] = useState(null);
    const [checkboxState, setCheckboxState] = useState(false);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [error1, setError1] = useState(null); // State to manage the error message
    const [error2, setError2] = useState(null); // State to manage the error message

    useEffect(() => {
        const fetchData = async () => {
            // setIsLoading(true);
            try {
                // const params = {
                //     p_reportId: reportId[0]
                // };
                const data = await fetchDynamicData(41);
                setRoleList(data.data || []);
                if (data.data.length === 0) {
                    setError1("No Roles found.");
                }
            } catch (error) {
                console.log("Failed to fetch Roles:", error);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);
            try {
                // const data = await fetchMenu("dashboardModulePermissionDisplay", roleId);
                // console.log("data menu:", data[0]);
                // setAllData(data[1]);
                // setColumns(JSON.parse(data[0][0].reportHeaders));
                const params = {
                    p_roleId: Number(roleId),
                };
                const data = await fetchDynamicData(53, params);
                console.log("chartdata:", data);
                if (data.data) {
                    setAllData(data.data[1]);
                    setColumns(JSON.parse(data.data[0][0].reportHeaders));
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError2(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError2(data.message);
                }
            }
            catch (error) {
                console.log("API 53 error:", error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (roleId) {
            fetchData();
        }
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

    const handleCheckBox = async (moduleName, moduleId, permission) => {
        try {
            // console.log("roleId:", roleId, "Updating permission for moduleId:", moduleId, "permission:", permission);
            // const data = await modulePermissionAssign("dashboardModulePermissionAssign", roleId, moduleId, permission);
            // if (data.success) {
            //     setCheckboxState(prevState => !prevState); // Toggle checkbox state
            //     setSnackbarOpen(true);
            //     permission === 1 ? setSnackbarMessage(`${moduleName} Permission assigned successfully`) : setSnackbarMessage(`${moduleName} Permission revoked successfully`);
            // } else {
            //     setSnackbarOpen(true);
            //     setSnackbarMessage("Permission already assigned");
            // }
            const params = {
                p_roleId: Number(roleId),
                p_moduleId: Number(moduleId),
                permission: Number(permission),
            };
            const data = await fetchDynamicData(52, params);
            console.log("52 data:", data);
            if (data.data) {
                setCheckboxState(prevState => !prevState); // Toggle checkbox state
                setSnackbarOpen(true);
                permission === 1 ? setSnackbarMessage(`${moduleName} Permission assigned successfully`) : setSnackbarMessage(`${moduleName} Permission revoked successfully`);
            } else if (data.response && data.status === false) {
                console.error("52 Application error:", data?.response?.data);
                setSnackbarOpen(true);
                setSnackbarMessage(JSON.stringify(data?.response?.data));
                // setError3(data?.response?.data);
            } else {
                console.error("52 Server error:", data.message);
                setSnackbarOpen(true);
                setSnackbarMessage(JSON.stringify(data?.message));
                // setError3(data.message);
            }
        } catch (error) {
            console.error("API 52 error:", error);
            setSnackbarOpen(true);
            setSnackbarMessage("Error occurred while assigning permission");
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    // const renderSwitchCell = (params) => {
    //     return (
    //         <input
    //             type="checkbox"
    //             checked={params.value === 1} // Assuming 1 represents "ON" and 0 represents "OFF"
    //             onChange={(event) => handleCheckBox(params.row.moduleId, event.target.checked ? 1 : 0)}
    //         />
    //     );
    // };
    const renderSwitchCell = (params) => {
        return (
            <ToggleSwitch
                checked={params.value === 1} // Assuming 1 represents "ON" and 0 represents "OFF"
                onChange={(event) => handleCheckBox(params.row.moduleName, params.row.moduleId, event.target.checked ? 1 : 0)}
            />
        );
    };

    const handleSupplierSelection = async (values) => {
        // Check if the values have changed
        if (roleId !== values.value) {
            setRoleId(values.value);
        }
    };

    return (
        <div>
            <Seo title="Module Management" />
            <PageHeader
                currentpage="Module Management"
                activepage="Role Permissions"
                mainpage="Module Management"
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
                        {/* <UserDropdown onUserChange={handleUserChange} /> */}
                        {error1 ? <ErrorMessageBox errorMessage={error1} />
                            : roleList.length > 0 && (
                                <div className='z-40'>
                                    <GenericDropdown
                                        classProp={`min-w-40`}
                                        data={roleList}
                                        valueKey="roleId" // Key in data to be used as value
                                        labelKey="roleName" // Key in data to be used as label
                                        placeholder="--Select Role--"
                                        onSelectionChange={handleSupplierSelection}
                                    />
                                </div>
                            )}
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
                        {error2 ? <ErrorMessageBox errorMessage={error2} />
                            : allData.length > 0 ? (<DataGrid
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
ModuleManagement.layout = "Contentlayout";
export default ModuleManagement;
