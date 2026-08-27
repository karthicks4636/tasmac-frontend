import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import FilterRegionDistrictDateSubmit from '@/shared/filters/filter-date-region-district-bulk-download';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import { exportBulkReportToExcel, exportDynamicReportToExcel } from "@/component/exportToFile/exportToExcelBulkShops";

const DynamicReportPage = () => {
    const router = useRouter();
    const { id } = router.query;
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDownloading, setIsDownloading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [abortController, setAbortController] = useState(null);
    const [currentFilters, setCurrentFilters] = useState(null);

    // Check if report exists and is accessible
    useEffect(() => {
        checkAndHandleSession();
        const validateReport = async () => {
            if (id) {
                try {
                    const params = {
                        p_reportId: id
                    };
                    const data = await fetchDynamicData(7, params);
                    if (data?.data?.length <= 0 && data.status === true) {
                        setError("Page Not Found");
                    } else if (data.response && data.status === false) {
                        console.error("Application error:", data?.response?.data);
                        setError(data?.response?.data);
                    } else if (data?.message && data.status === false) {
                        console.error("Server error:", data);
                        setError(`Report with ID ${id} not found`);
                    } else {
                        setFirstEffectSuccess(true);
                        setError("");
                    }
                } catch (error) {
                    console.error("Error validating report:", error);
                    setError("Error validating report");
                }
            }
        };
        validateReport();
    }, [id]);

    // Fetch data when filters change or refresh is triggered
    useEffect(() => {
        const fetchData = async () => {
            if (!firstEffectSuccess || !id) return;
            
            setIsLoading(true);      
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;
                
                // Format date to YYYY-MM-DD
                const formattedDate = selectedDate.toISOString().split('T')[0];
                
                const selectedParam = {
                    p_reportId: Number(id),
                    p_districtId: Number(selectedDistrict),
                    p_startDate: formattedDate
                };
                
                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(210, selectedParam, { signal });
                console.log(`chartdata for report ${id}:`, data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    
                    // Handle different title formats
                    const titleData = JSON.parse(data.data[4][0].title);
                    if (Array.isArray(titleData) && titleData.length > 0) {
                        setPageTitle(titleData[0].chartTitle || "");
                        setPageTitle2(titleData[0].chartTitle2 || "");
                    } else {
                        setPageTitle(titleData.chartTitle || "");
                    }
                    
                    setIsClient(true);
                    setError("");
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data?.message && data.status === false) {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error(`Error in API for report ${id}:`, error);
                if (error.name !== 'AbortError') {
                    setError("Failed to fetch data");
                }
            }
            finally {
                setIsLoading(false);
            }
        };
        
        if (firstEffectSuccess && 
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedDate !== null && selectedDate !== undefined
        ) {
            fetchData();
        }
    }, [refreshKey, selectedDistrict, selectedDate, firstEffectSuccess, id]);

    // Handle Excel download from filter component
    const handleExcelDownload = async (filters) => {
        if (!filters && !currentFilters) {
            console.error("No filters selected");
            return;
        }

        const downloadFilters = filters || currentFilters;
        
        setIsDownloading(true);
        try {
            // Format date to YYYY-MM-DD
            const formattedDate = new Date(downloadFilters.selectedDate).toISOString().split('T')[0];
            
            // Use the enhanced dynamic report export function
            await exportDynamicReportToExcel(
                Number(id),
                downloadFilters.selectedDistrict,
                formattedDate
            );
        } catch (error) {
            console.error("Error downloading Excel:", error);
        } finally {
            setIsDownloading(false);
        }
    };

    const handleRefresh = async (values) => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
        }
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);
        
        // Store current filters for Excel download
        setCurrentFilters(value);
        
        if (
            (value.selectedDistrict !== undefined && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedDate !== undefined && value.selectedDate !== selectedDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedDate(new Date(value.selectedDate)); // Convert back to Date object
        } else {
            setRefreshKey(prevKey => prevKey + 1);
        }
    };

    return (
        <div className='relative pb-8'>
            <Seo title={pageTitle || "District Wise Product Wise CB Report Bulk Download"} />
            <PageHeader
                currentpage={pageTitle || "District Wise Product Wise CB Report Bulk Download"}
                activepage="Dashboard"
                mainpage={pageTitle || "District Wise Product Wise CB Report Bulk Download"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {pageTitle || "District Wise Product Wise CB Report Bulk Download"}
                    {!isLoading && pageTitle2 && (
                        <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {pageTitle2}
                        </div>
                    )}
                </div>
            </div>

            <FilterRegionDistrictDateSubmit
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
                onExcelDownload={handleExcelDownload}
                isDownloading={isDownloading}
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
                    <div className="box-body">Import the Excel FIle To View the Product wise CB Detailed Report for All Shops </div>
                )}
            </div>
        </div>
    );
};

DynamicReportPage.layout = "Contentlayout";
export default DynamicReportPage;
