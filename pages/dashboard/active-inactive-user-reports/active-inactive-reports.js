import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ActiveInActiveFilter from '@/shared/filters/filter-user-active-inactive';

const ReportPage = () => {
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedUserTypeId, setSelectedUserTypeId] = useState(0);
    const [selectedRoleId, setSelectedRoleId] = useState(0);
    const [selectedIsActive, setSelectedIsActive] = useState(1);
    const [abortController, setAbortController] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;

                const selectedParam = {
                    p_userTypeId: selectedUserTypeId ? Number(selectedUserTypeId) : 0,
                    p_roleId: selectedRoleId ? Number(selectedRoleId) : 0,
                    p_isActive: selectedIsActive
                };

                console.log("API 206 params:", selectedParam);
                const data = await fetchDynamicData(206, selectedParam, { signal });
                console.log("API 206 response:", data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setAllData2(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setPageTitle2(JSON.parse(data.data[4][0].title)[0].chartTitle2);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data?.message) {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error("Error fetching data:", error);
                    setError("Error fetching data");
                }
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();

        return () => {
            abortController?.abort();
        };
    }, [refreshKey, selectedUserTypeId, selectedRoleId, selectedIsActive]);

    const handleRefresh = () => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (filterValues) => {
        console.log("Filter values received:", filterValues);
        setSelectedUserTypeId(filterValues.selectedUserTypeId || null);
        setSelectedRoleId(filterValues.selectedRoleId || null);
        setSelectedIsActive(filterValues.selectedIsActive !== undefined ? filterValues.selectedIsActive : 1);
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
        }
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title items-center px-4 py-3 gap-2 border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    {!isLoading && pageTitle2 && (
                        <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {pageTitle2}
                        </div>
                    )}
                    {!isLoading && allData2.length > 0 && (
                        <div className='flex flex-row gap-0 items-center'>
                            {selectedIsActive === 1 && (
                                <button
                                    id='button1'
                                    type='button'
                                    className='p-2 border-t-2 border-b-2 rounded-none bg-green-100 hover:bg-green-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                    onClick={() => setAllData1(allData2.filter((item) => item.ActiveStatus === 'Active'))}
                                >
                                    Active Count: {allData2.filter((item) => item.ActiveStatus === 'Active').length}
                                </button>
                            )}
                            {selectedIsActive === 0 && (
                                <button
                                    id='button1'
                                    type='button'
                                    className='p-2 border-2 rounded-r-md rounded-l-none bg-red-100 hover:bg-red-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                    onClick={() => setAllData1(allData2.filter((item) => item.ActiveStatus === 'Inactive'))}
                                >
                                    Inactive Count: {allData2.filter((item) => item.ActiveStatus === 'Inactive').length}
                                </button>
                            )}
                            {selectedIsActive === null && (
                                <>
                                    <button
                                        id='button1'
                                        type='button'
                                        className='p-2 border-t-2 border-b-2 rounded-none bg-green-100 hover:bg-green-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                        onClick={() => setAllData1(allData2.filter((item) => item.ActiveStatus === 'Active'))}
                                    >
                                        Show Active: {allData2.filter((item) => item.ActiveStatus === 'Active').length}
                                    </button>
                                    <button
                                        id='button1'
                                        type='button'
                                        className='p-2 border-2 rounded-r-md rounded-l-none bg-red-100 hover:bg-red-200 hover:drop-shadow-lg active:scale-90 duration-200'
                                        onClick={() => setAllData1(allData2.filter((item) => item.ActiveStatus === 'Inactive'))}
                                    >
                                        Show Inactive: {allData2.filter((item) => item.ActiveStatus === 'Inactive').length}
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <ActiveInActiveFilter
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? (
                    <ErrorMessageBox errorMessage={error} />
                ) : allData1.length > 0 ? (
                    <MuiDataGrid
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                    />
                ) : (
                    <div className="box-body">No data found</div>
                )}
            </div>
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
