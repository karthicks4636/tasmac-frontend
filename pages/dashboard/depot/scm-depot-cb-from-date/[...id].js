import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import FilterRegionDepotDateSubmit from '@/shared/filters/filter-region-depot-from-date';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import Alert from '@mui/material/Alert';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [selectedDate, setSelectedDate] = useState(null);
    const [filterReset, setFilterReset] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDepot, setSelectedDepot] = useState(null);
    const [abortController, setAbortController] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [showValidationMessage, setShowValidationMessage] = useState(false);

    // Check if all required filters are selected
    const hasRequiredFilters = () => {
        return selectedDepot && selectedDate;
    };

    // Fetch report data when reportId is available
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
                } catch (error) {
                    console.error("Error fetching available reports:", error);
                }
            }
        };
        fetchData();
    }, [reportId]);

    // Fetch final data when all filters are selected
    useEffect(() => {
        const fetchData = async () => {
            if (!selectedDate || !reportId || !reportId[0] || !firstEffectSuccess) return;

            setIsLoading(true);

            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;

                const params = {
                    p_reportId: Number(reportId[0]),
                    p_depotId: selectedDepot || 0, // Set default value to 0
                    p_startDate: selectedDate,
                };

                const data = await fetchDynamicData(214, params, { signal });
                console.log(`fetched data for API 214 report ${reportId}:`, data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setIsClient(true);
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
                console.error("Error fetching report data:", error);
            }
            finally {
                setIsLoading(false);
            }
        };

        fetchData();

        return () => abortController?.abort();
    }, [refreshKey, selectedDepot, selectedDate, reportId, firstEffectSuccess]);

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

    const handleFilterChange = (value) => {
        console.log("handleFilterChange filter values: ", value);
        if (
            (value.selectedDepot !== undefined && value.selectedDepot !== selectedDepot) ||
            (value.selectedRegion !== undefined && value.selectedRegion !== selectedRegion) ||
            (value.selectedDate !== undefined && value.selectedDate !== selectedDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDepot(value.selectedDepot);
            setSelectedRegion(value.selectedRegion);
            setSelectedDate(value.selectedDate);
        } else {
            setRefreshKey(prevKey => prevKey + 1);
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
            <FilterRegionDepotDateSubmit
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
                ) : allData1.length > 0 ? (
                    <MuiDataGrid
                        columns={columns1}
                        rows={allData1}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                        isButtonVisible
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
