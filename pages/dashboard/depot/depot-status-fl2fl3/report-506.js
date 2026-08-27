import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import FilterRegionDepotStatus from '@/shared/filters/filter-region-depot-status';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import Alert from '@mui/material/Alert';

const ReportPage = () => {
    const router = useRouter();
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDepot, setSelectedDepot] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState(null);
    const [abortController, setAbortController] = useState(null);
    const [showValidationMessage, setShowValidationMessage] = useState(false);

    // Check if all required filters are selected
    const hasRequiredFilters = () => {
        return selectedDepot !== null && selectedDepot !== undefined &&
               selectedStatus !== null && selectedStatus !== undefined;
    };

    // Session check only
    useEffect(() => {
        checkAndHandleSession();
    }, []);

    // Hide validation message when filters are selected
    useEffect(() => {
        if (hasRequiredFilters()) {
            setShowValidationMessage(false);
        }
    }, [selectedDepot, selectedStatus]);

    // Fetch final data when all filters are selected
    useEffect(() => {
        const fetchData = async () => {
            // Don't fetch if required filters are not selected
            if (!hasRequiredFilters()) {
                setShowValidationMessage(true);
                return;
            }

            setIsLoading(true);
            setShowValidationMessage(false); // Hide validation message when fetching

            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;
                
                const params = {
                    p_depotId: selectedDepot,
                    p_status: selectedStatus,
                };
                
                const data = await fetchDynamicData(209, params, { signal });
                console.log('fetched data for API 209:', data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setError("");
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data?.message) {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error("Error fetching available reports:", error);
                if (error.name !== 'AbortError') {
                    setError("Failed to fetch report data");
                }
            }
            finally {
                setIsLoading(false);
            }
        };

        fetchData();
        
        return () => abortController?.abort();
    }, [refreshKey, selectedDepot, selectedStatus]);

    const handleRefresh = async (values) => {
        // Only refresh if filters are selected
        if (hasRequiredFilters()) {
            setRefreshKey(prevKey => prevKey + 1);
        } else {
            setShowValidationMessage(true);
        }
    };

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort();
            setIsLoading(false);
        }
    };

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);
        
        // Update filter states
        if (value.selectedDepot !== undefined) {
            setSelectedDepot(value.selectedDepot);
        }
        if (value.selectedRegion !== undefined) {
            setSelectedRegion(value.selectedRegion);
        }
        if (value.selectedStatus !== undefined) {
            setSelectedStatus(value.selectedStatus);
        }

        // If all required filters are provided, trigger refresh
        if (value.selectedDepot !== undefined && value.selectedStatus !== undefined) {
            setRefreshKey(prevKey => prevKey + 1);
        } else {
            setShowValidationMessage(true);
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
            <div className='box box-body py-3 flex-row justify-between items-center box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            </div>
            <FilterRegionDepotStatus
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
                handleRefresh={handleRefresh}
            />

            {/* Data Grid */}
            <div className="box" style={{ border: "none", boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)" }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? (
                    <ErrorMessageBox errorMessage={error} />
                ) : showValidationMessage && !hasRequiredFilters() ? (
                    <div className="box-body p-0">
                        <Alert
                            severity="info"
                            sx={{
                                backgroundColor: '#e6f2ff',
                                color: '#1a3e72',
                                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                width: '100%',
                                borderLeft: '4px solid #4dabf5',
                                '& .MuiAlert-icon': {
                                    color: '#1a3e72'
                                }
                            }}
                        >
                            Please select all filters to view the report
                        </Alert>
                    </div>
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
