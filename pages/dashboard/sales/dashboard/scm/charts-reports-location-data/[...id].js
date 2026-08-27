// pages\dashboard\sales\dashboard\scm\charts-reports-location\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import DateFilter from '@/shared/filters/dateFilter-refresh';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import FilterRegionDistrictShopIndex from '@/shared/filters/filter-region-district-shop-date/filter-region-district-shop-date-index';
import Alert from '@mui/material/Alert';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("Inspection Report");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [abortController, setAbortController] = useState(null);
    const [showFilterMessage, setShowFilterMessage] = useState(true);

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            if (reportId) {
                try {
                    const params = {
                        p_reportId: reportId[0]
                    };
                    const data = await fetchDynamicData(7, params);
                    if (data?.data?.length <= 0 && data.status === true) {
                        setError("Page Not Found");
                    } else if (data.response && data.status === false) {
                        console.error("Application error:", data?.response?.data);
                        setError(data?.response?.data);
                    } else if (data?.message && data.status === false) {
                        console.error("Server error:", data.message);
                        setError(data.message);
                    } else {
                        setFirstEffectSuccess(true);
                    }
                }
                catch (error) {
                    console.error("Error fetching available reports:", error);
                }
            }
        };
        fetchData();
    }, [reportId]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;

                const params = {
                    p_reportId: Number(reportId[0]),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                    p_startDate: startDate,
                    p_endDate: endDate
                };

                const data = await fetchDynamicData(100, params, { signal });
                
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setShowFilterMessage(false);
                } else if (data.message === "canceled") {
                    setError("");
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                if (error.name !== 'AbortError') {
                    console.error(error);
                }
            } finally {
                setIsLoading(false);
            }
        };
        
        if (reportId && reportId[0] && firstEffectSuccess && startDate && endDate && selectedRegion !== null && selectedDistrict !== null && selectedShopNo !== null) {
            fetchData();
        } else if (reportId && reportId[0] && firstEffectSuccess) {
            setShowFilterMessage(true);
        }

        return () => abortController?.abort();
    }, [reportId, selectedRegion, selectedDistrict, selectedShopNo, startDate, endDate, refreshKey, firstEffectSuccess]);

    const handleRefresh = () => {
        if (!startDate || !endDate) {
            setShowFilterMessage(true);
            return;
        }
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        if (value.startDate && value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
            setShowFilterMessage(false);
        }

        if (
            (value.selectedDistrict && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion && value.selectedRegion !== selectedRegion) ||
            (value.selectedShopNo && value.selectedShopNo !== selectedShopNo)
        ) {
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedShopNo(value.selectedShopNo);
        }
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
        }
        setRefreshKey(prevKey => prevKey + 1);
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            </div>
            
            <DateFilter 
                onFilterChange={handleFilterChange} 
                loading={isLoading} 
                handleCancelFetch={handleCancelFetch}
                handleRefresh={handleRefresh}
            />
            
            {showFilterMessage && (
                <div className="mb-4" style={{ 
                    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                    borderRadius: '4px',
                    overflow: 'hidden'
                }}>
                    <Alert severity="info" style={{ 
                        backgroundColor: '#e0f2fe', 
                        color: '#0369a1',
                        borderLeft: '4px solid #0369a1'
                    }}>
                        Please select the filter to view the report
                    </Alert>
                </div>
            )}

            <FilterRegionDistrictShopIndex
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
                    <div className="box-body select-none">No data found</div>
                )}
            </div>
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
