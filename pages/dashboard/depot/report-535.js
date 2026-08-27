// pages\dashboard\sales\dashboard\tasmac-closing-balance-report\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import DateFilter from '@/shared/filters/filter-from-date-to-date-fl2fl3-type/dateFilter';
import FL2FL3Filter from '@/shared/filters/filter-from-date-to-date-fl2fl3-type/fl2fl3Filter';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    
    // Filter states
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [fl2fl3Type, setFl2fl3Type] = useState("");
    const [fl2fl3Id, setFl2fl3Id] = useState("");
    const [datesReady, setDatesReady] = useState(false);
    const [abortController, setAbortController] = useState(null);
    
    // Track if we have initial filter values
    const [hasInitialFilters, setHasInitialFilters] = useState(false);
    // Debounce timer reference
    const debounceTimerRef = useRef(null);

    useEffect(() => {
        checkAndHandleSession();
        setFirstEffectSuccess(true);
    }, []);

    // Debounced API call function
    const debouncedFetchData = () => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        
        debounceTimerRef.current = setTimeout(() => {
            fetchData();
        }, 300); // 300ms debounce delay
    };

    // Fetch data function
    const fetchData = async () => {
        // Only fetch data if all filters are set
        if (!startDate || !endDate || !fl2fl3Type || !fl2fl3Id) {
            console.log("Skipping API call - missing filter values:", {
                startDate, endDate, fl2fl3Type, fl2fl3Id
            });
            return;
        }

        setIsLoading(true);
        setError(null);
        
        try {
            const controller = new AbortController();
            setAbortController(controller);
            const signal = controller.signal;

            // Prepare parameters according to API 218 specification
            const selectedParam = {
                p_startDate: startDate,
                p_endDate: endDate,
                p_fl2fl3Type: fl2fl3Type,
                p_fl2fl2Id: Number(fl2fl3Id) // Note: param name is p_fl2fl2Id (not p_fl2fl3Id)
            };

            console.log("Calling API 218 with parameters:", selectedParam);
            const data = await fetchDynamicData(218, selectedParam, { signal });
            console.log("API 218 Response:", data);

            if (data && data.data) {
                setError("");
                
                // Set data
                if (data.data[1] && Array.isArray(data.data[1])) {
                    setAllData1(data.data[1]);
                } else {
                    setAllData1([]);
                }
                
                // Parse report headers
                if (data.data[0] && data.data[0][0] && data.data[0][0].reportHeaders) {
                    try {
                        setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    } catch (e) {
                        console.error("Error parsing report headers:", e);
                        setColumns1([]);
                    }
                }
                
                // Parse page title
                if (data.data[4] && data.data[4][0] && data.data[4][0].title) {
                    try {
                        const titleData = JSON.parse(data.data[4][0].title);
                        if (titleData && titleData[0] && titleData[0].chartTitle) {
                            setPageTitle(titleData[0].chartTitle);
                        }
                    } catch (e) {
                        console.error("Error parsing title:", e);
                        setPageTitle("Report");
                    }
                }
            } else if (data && data.response && data.status === false) {
                console.error("Application error:", data?.response?.data);
                setError(data?.response?.data || "Application error occurred");
            } else {
                console.error("Server error:", data?.message);
                setError(data?.message || "Server error occurred");
            }
        } catch (error) {
            console.error("Fetch error:", error);
            if (error.name !== 'AbortError') {
                setError(error.message || "Failed to fetch data");
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Main effect to trigger API calls
    useEffect(() => {
        if (firstEffectSuccess && startDate && endDate && fl2fl3Type && fl2fl3Id) {
            debouncedFetchData();
        }
        
        // Cleanup timer on unmount
        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [refreshKey, firstEffectSuccess, startDate, endDate, fl2fl3Type, fl2fl3Id]);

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

    // Handle date filter changes
    const handleDateFilterChange = (value) => {
        console.log("Date filter values received:", value);
        
        if (value.startDate && value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
            setDatesReady(true);
            
            if (!hasInitialFilters) {
                setHasInitialFilters(true);
            }
        }
        
        if (value.isRefresh) {
            handleRefresh();
        }
    };

    // Handle FL2FL3 filter changes - Immediate update
    const handleFl2Fl3FilterChange = (value) => {
        console.log("FL2FL3 filter values received:", value);
        
        if (value.fl2fl3Type !== undefined && value.fl2fl3Id !== undefined) {
            setFl2fl3Type(value.fl2fl3Type);
            setFl2fl3Id(value.fl2fl3Id);
            
            // If dates are already ready, trigger debounced fetch
            if (datesReady && startDate && endDate) {
                debouncedFetchData();
            }
        }
    };

    // Handle date changes from DateFilter
    const handleDateChange = (dates) => {
        if (dates.startDate && dates.endDate) {
            setStartDate(dates.startDate);
            setEndDate(dates.endDate);
            setDatesReady(true);
        }
    };

    // Check if all filters are ready
    const allFiltersReady = startDate && endDate && fl2fl3Type && fl2fl3Id;

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
            />
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "Report"}
            </div>

            {/* Date Filter */}
            <DateFilter
                onFilterChange={handleDateFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
                onDateChange={handleDateChange}
                initialDatesReady={hasInitialFilters}
            />

            {/* FL2FL3 Filter */}
            <FL2FL3Filter
                onFilterChange={handleFl2Fl3FilterChange}
                datesReady={datesReady}
            />

            {/* Data Grid */}
            <div className="box" style={{ border: "none", boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)" }}>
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
