import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGridExpand from '@/component/muiDataGrid/expand-components/muiDataGrid-expand';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import FilterButtonRegionDistrictShopSubmitIndex from '@/shared/filters/filter-region-district-shop-submit/filter-region-district-shop-submit-index';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const ReportPage = () => {
    const router = useRouter();
    const { id } = router.query; // Changed from reportId to id
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [pageTitle2, setPageTitle2] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0); // Initialize with 0 instead of null
    const [selectedDistrict, setSelectedDistrict] = useState(0); // Initialize with 0 instead of null
    const [selectedShopNo, setSelectedShopNo] = useState(0); // Initialize with 0 instead of null
    const [abortController, setAbortController] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);

    // Check if report exists and is accessible (Similar to reference code)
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

    // Fetch data when filters change or refresh is triggered (Similar to reference code)
    useEffect(() => {
        const fetchData = async () => {
            if (!firstEffectSuccess || !id) return;
            
            setIsLoading(true);      
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;
                
                // Use the same parameter structure as reference code
                const selectedParam = {
                    p_reportId: Number(id),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo)
                };
                
                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(208, selectedParam, { signal });
                console.log(`chartdata for report ${id}:`, data);

                if (data.data && data.status === true) {
                    // Main data is in data.data[1]
                    const mainData = data.data[1] || [];
                    setAllData1(mainData);
                    
                    // Check if there's productDetails in the data
                    let productDetailsArray = [];
                    if (mainData.length > 0 && mainData[0].productDetails) {
                        productDetailsArray = mainData.map(item => item.productDetails || []).flat();
                    }
                    
                    setAllData2(productDetailsArray);
                    
                    // Create columns for product details
                    if (productDetailsArray.length > 0) {
                        const uniqueColumns = [];
                        const seenColumns = new Set();
                        
                        productDetailsArray.forEach(product => {
                            Object.keys(product).forEach(key => {
                                if (!seenColumns.has(key)) {
                                    seenColumns.add(key);
                                    uniqueColumns.push({
                                        field: key,
                                        title: key.charAt(0).toUpperCase() + key.slice(1).replace(/_/g, ' ')
                                    });
                                }
                            });
                        });
                        
                        setColumns2(uniqueColumns);
                    } else {
                        setColumns2([]);
                    }
                    
                    setPageTitle2("Product Details");
                    
                    // Set main columns from reportHeaders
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
                    
                    // Set page title
                    if (data.data[4] && data.data[4][0] && data.data[4][0].title) {
                        try {
                            const titleData = JSON.parse(data.data[4][0].title);
                            if (titleData && titleData[0] && titleData[0].chartTitle) {
                                setPageTitle(titleData[0].chartTitle);
                            } else {
                                setPageTitle("Report");
                            }
                        } catch (parseError) {
                            console.error("Error parsing title:", parseError);
                            setPageTitle("Report");
                        }
                    } else {
                        setPageTitle("Report");
                    }
                    
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data || "Application error occurred");
                } else if (data?.message) {
                    console.error("Server error:", data.message);
                    setError(data.message || "Server error occurred");
                } else if (data.status === false) {
                    setError(data.message || "Request failed");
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
        
        // Use the same condition as reference code
        if (firstEffectSuccess && 
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined
        ) {
            fetchData();
        }
    }, [refreshKey, selectedRegion, selectedDistrict, selectedShopNo, firstEffectSuccess, id]);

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
        if (
            (value.selectedDistrict !== undefined && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion !== undefined && value.selectedRegion !== selectedRegion) ||
            (value.selectedShopNo !== undefined && value.selectedShopNo !== selectedShopNo)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedShopNo(value.selectedShopNo);
        } else {
            setRefreshKey(prevKey => prevKey + 1);
        }
    };

    const handleStockTransferClick = () => {
        router.push("/dashboard/stock/report-542");
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
            />
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                <div>
                    {isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
                </div>
                <div>
                    <button
                        onClick={handleStockTransferClick}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                    >
                        Check Stock Transfer
                    </button>
                </div>
            </div>
            
            <FilterButtonRegionDistrictShopSubmitIndex
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

            {/* Data Grid */}
            <div className="box" style={{ border: "none", boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)" }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? (
                    <ErrorMessageBox errorMessage={error} />
                ) : allData1.length > 0 ? (
                    <MuiDataGridExpand
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                        columns1={columns2}
                        rows2={allData2}
                        pageTitle1={pageTitle2}
                    />
                ) : (
                    <div className="box-body select-none">
                        {firstEffectSuccess && selectedRegion && selectedDistrict && selectedShopNo 
                            ? "No data found for the selected filters" 
                            : "Please select region, district, and shop to view data"}
                    </div>
                )}
            </div>
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
