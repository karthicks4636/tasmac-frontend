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
import FilterButtonRegionDistrictShopSubmitIndex from '@/shared/filters/filter-region-district-shop-submit/filter-region-district-shop-submit-index';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const DynamicReportPage = () => {
    const router = useRouter();
    const { id } = router.query;
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [abortController, setAbortController] = useState(null);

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
                
                const selectedParam = {
                    p_reportId: Number(id),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo)
                };
                
                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(208, selectedParam, { signal });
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

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {isLoading ? 'Loading...' : pageTitle ? pageTitle : "Dynamic Report"}
                    {!isLoading && pageTitle2 && (
                        <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {pageTitle2}
                        </div>
                    )}
                </div>
            </div>

            <FilterButtonRegionDistrictShopSubmitIndex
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

DynamicReportPage.layout = "Contentlayout";
export default DynamicReportPage;
