// pages/dashboard/stock/report/[id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const DynamicReportPage = () => {
    const router = useRouter();
    const { id } = router.query;
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [abortController, setAbortController] = useState(null);
    const [isInitialized, setIsInitialized] = useState(false);

    // Initialize on mount - SIMILAR TO REFERENCED PAGE
    useEffect(() => {
        checkAndHandleSession();
        setIsInitialized(true);
    }, []);

    // Fetch data - SIMILAR TO REFERENCED PAGE
    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);      
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;
                
                console.log("Fetching report data for API 221...");
                
                // API CALL WITHOUT ANY PARAMETERS - LIKE REFERENCED PAGE
                const data = await fetchDynamicData(221, {}, { signal });
                console.log(`API 221 response:`, data);

                if (data && data.data && data.status === true) {
                    console.log("Data structure:", data.data);
                    
                    // Check data structure
                    if (data.data[1]) {
                        setAllData1(data.data[1]);
                    } else {
                        setAllData1([]);
                    }
                    
                    // Parse columns
                    if (data.data[0] && data.data[0][0] && data.data[0][0].reportHeaders) {
                        try {
                            const headers = JSON.parse(data.data[0][0].reportHeaders);
                            setColumns1(headers);
                        } catch (parseError) {
                            console.error("Error parsing reportHeaders:", parseError);
                            setColumns1([]);
                        }
                    } else {
                        setColumns1([]);
                    }
                    
                    // Parse title
                    if (data.data[4] && data.data[4][0] && data.data[4][0].title) {
                        try {
                            const titleData = JSON.parse(data.data[4][0].title);
                            if (Array.isArray(titleData) && titleData.length > 0) {
                                setPageTitle(titleData[0].chartTitle || "");
                                setPageTitle2(titleData[0].chartTitle2 || "");
                            } else {
                                setPageTitle(titleData.chartTitle || "");
                            }
                        } catch (parseError) {
                            console.error("Error parsing title:", parseError);
                            setPageTitle("Dynamic Report");
                        }
                    } else {
                        setPageTitle("Dynamic Report");
                    }
                    
                    setError("");
                } else if (data?.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data || "Application error occurred");
                } else if (data?.message && data.status === false) {
                    console.error("Server error:", data.message);
                    setError(data.message || "Server error occurred");
                } else if (data?.status === false) {
                    setError(data.message || "Request failed");
                } else {
                    setError("No data returned from server");
                }
            }
            catch (error) {
                console.error(`Error in API 221:`, error);
                if (error.name !== 'AbortError') {
                    setError("Failed to fetch data. Please try again.");
                }
            }
            finally {
                setIsLoading(false);
            }
        };
        
        // Fetch data when component is initialized - NO ID DEPENDENCY
        if (isInitialized) {
            fetchData();
        }
        
        // Cleanup
        return () => {
            if (abortController) {
                abortController.abort();
            }
        };
    }, [refreshKey, isInitialized]);

    const handleRefresh = async () => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
        }
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleBackButtonClick = () => {
        router.push("/dashboard/sales/dashboard/report-location-region-district-expand/539/");
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
            />
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                <div className='flex gap-4 items-center'>
                    <button 
                        onClick={handleBackButtonClick}
                        className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        title="Go back to previous page"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                        </svg>
                        Back
                    </button>
                    <div>
                        <div className="text-lg font-semibold">
                            {isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
                        </div>
                        {!isLoading && pageTitle2 && (
                            <div className='mt-1 p-2 border border-gray-300 rounded-md bg-gray-50'>
                                {pageTitle2}
                            </div>
                        )}
                    </div>
                </div>
            </div>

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
                    <div className="box-body select-none">
                        {isInitialized ? "No data found" : "Loading..."}
                    </div>
                )}
            </div>
        </div>
    );
};

DynamicReportPage.layout = "Contentlayout";
export default DynamicReportPage;
