// pages\dashboard\stock\rv-opening-stock\report-53.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import MultiColorButton from "@/component/multicolorButton";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid53 from '@/component/muiDataGrid/muiDataGrid-53';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import FilterRegionDistrictShopSubmitIndex from '@/shared/filters/filter-region-district-shop-submit/filter-region-district-shop-submit-index';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';
import LinearProgress from '@mui/material/LinearProgress';

const ReportPage = () => {
    const router = useRouter();
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarState, setSnackbarState] = useState('');
    const [permissionSubmitProcess, setPermissionSubmitProcess] = useState(false);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        checkAndHandleSession();

        const fetchData = async () => {
            if (!permissionSubmitProcess) {
                setIsLoading(true);
            }
            // setAllData1([]);
            // setColumns1([]);
            // setPageTitle("");
            setError("");
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                const params = {
                    p_reportId: 53,
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                };
                console.log("param log before API call:", params);
                const data = await fetchDynamicData(98, params, { signal });
                console.log(`fetched data for API 98 report 53:`, data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setAllData2(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                } else if (data.message === "canceled") {
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                if (error.name === 'AbortError') {
                    console.warn("Fetch request was cancelled");
                } else {
                    console.error("Error fetching data for API 98 report 53:", error);
                }
            }
            finally {
                setIsLoading(false);
                setPermissionSubmitProcess(false);
            }
        };
        if (
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined
        ) {
            fetchData();
        }

        return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    }, [refreshKey, selectedRegion, selectedDistrict, selectedShopNo]);

    const handleCheckBox = async (values) => {
        console.log("submit API 175:", values);
        setPermissionSubmitProcess(true);
        setIsLoading2(true);
        setSnackbarState("info");
        setSnackbarOpen(true);
        setSnackbarMessage("Loading...");
        try {
            const params = {
                p_permission: values.row.isStockVerification === 1 ? 0 : 1,
                p_shopId: values.row.shopId,
            };
            const data = await fetchDynamicData(175, params);
            console.log("submit API 175:", data);

            if (data.data) {
                setSnackbarState("success");
                setSnackbarOpen(true);
                setSnackbarMessage(data.data[0].message);
                handleRefresh();
                setError("");
            } else if (data.response) {
                console.error("Application error:", data?.response?.data);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(data?.response?.data.message);
            } else if (data?.message) {
                console.error("Server error:", data.message);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(JSON.stringify(data?.message));
            }
        } catch (error) {
            console.error("API 175 error:", error);
            // setSnackbarOpen(true);
            // setSnackbarMessage("Error occurred while assigning permission");
        } finally {
            setIsLoading2(false);
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);
        if (
            (value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion !== selectedRegion) ||
            (value.selectedShopNo !== selectedShopNo)
        ) {
            console.log("handleFilterChange filter values2: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedShopNo(value.selectedShopNo);
        } else {
            setRefreshKey(prevKey => prevKey + 1);
        }
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading(false); // Reset loading state
        }
        setRefreshKey(prevKey => prevKey + 1); // Keep the refreshKey unchanged
    };

    return (
        <div className='relative pb-8'>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarState} variant="filled" sx={{ width: '100%' }}>
                    {snackbarMessage}
                    {isLoading2 && <LinearProgress sx={{ marginTop: 1 }} />}
                </Alert>
            </Snackbar>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                {!isLoading && allData2.length > 0 ?
                    (<div className='flex flex-row gap-2 items-center'>
                        <button
                            id='button1'
                            type='button'
                            className='p-2 border-2 rounded-md bg-green-200 hover:bg-green-300 hover:drop-shadow-lg active:scale-90 duration-200'
                            onClick={() => setAllData1(allData2.filter((item) => item.isStockVerification === 1))}
                        >
                            Allowed Shops: {allData2.filter((item) => item.isStockVerification === 1).length}
                        </button>
                        <button
                            id='button2'
                            type='button'
                            className='p-2 border-2 rounded-md bg-red-200 hover:bg-red-300 hover:drop-shadow-lg active:scale-90 duration-200'
                            onClick={() => setAllData1(allData2.filter((item) => item.isStockVerification === 0))}
                        >
                            Disabled Shops: {allData2.filter((item) => item.isStockVerification === 0).length}
                        </button>
                        <button
                            id='button3'
                            type='button'
                            className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100 hover:drop-shadow-lg active:scale-90 duration-200'
                            onClick={() => setAllData1(allData2)}
                        >
                            Total Shops: {allData2.length}
                        </button>
                        <div
                            id='button4'
                            className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'
                        >
                            {/* Districts: {allData2.map((item) => item.districtName).length} */}
                            Districts: {new Set(allData2?.map(param => param.districtName)).size}
                        </div>
                        <div
                            id='button5'
                            className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'
                        >
                            {/* Regions: {allData2.filter((item) => item.srmName).length} */}
                            Regions: {new Set(allData2?.map(param => param.srmName)).size}
                        </div>
                    </div>)
                    : null}
            </div>

            <FilterRegionDistrictShopSubmitIndex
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
                    <MuiDataGrid53
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                        toggleSwitchChange={handleCheckBox}
                    // onSearch={chartData?.data && chartData?.data[3]}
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
