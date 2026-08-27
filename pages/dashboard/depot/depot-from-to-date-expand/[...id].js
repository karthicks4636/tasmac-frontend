import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import MuiDataGridExpand from '@/component/muiDataGrid/expand-components/muiDataGrid-expand';
import FilterRegionDepotDateSubmit from '@/shared/filters/filter-region-depot-date';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';
import Alert from '@mui/material/Alert';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [pageTitle2, setPageTitle2] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [error, setError] = useState(null);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [filterReset, setFilterReset] = useState(0);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDepot, setSelectedDepot] = useState(null);
    const [abortController, setAbortController] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [showValidationMessage, setShowValidationMessage] = useState(false);

    // Check if all required filters are selected
    const hasRequiredFilters = () => {
        return selectedDepot && startDate && endDate;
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
            setIsLoading(true);
            try {
                const controller = new AbortController();
                setAbortController(controller);
                const signal = controller.signal;
                const params = {
                    p_reportId: Number(reportId[0]),
                    p_depotId: selectedDepot,
                    p_startDate: startDate,
                    p_endDate: endDate,
                };
                const data = await fetchDynamicData(158, params, { signal });
                console.log(`fetched data for API 158 report ${reportId}:`, data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    // Extract productDetails from each object in data.data[1]
                    const productDetailsArray = data.data[1].map(item => item.productDetails).flat();

                    setAllData2(productDetailsArray);
                    // Function to convert a camelCase string to a more readable format
                    const toReadableFormat = (key) => {
                        return key.replace(/([A-Z])/g, ' $1')
                            .replace(/^./, (str) => str.toUpperCase())
                            .trim();
                    };
                    // Create the column array in key-value format
                    const setColumn2 = productDetailsArray.map(product => {
                        return Object.keys(product).map(key => ({
                            field: key,
                            title: key
                        }));
                    }).flat();

                    setColumns2(setColumn2);
                    setPageTitle2("Product Details");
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
                console.error("Error fetching available reports:", error);
            }
            finally {
                setIsLoading(false);
            }
        };

        if (reportId && reportId[0] && firstEffectSuccess &&
            startDate !== null && startDate !== undefined &&
            endDate !== null && endDate !== undefined &&
            selectedDepot !== null && selectedDepot !== undefined
        ) {
            fetchData();
        }
        return () => abortController?.abort();
    }, [refreshKey, reportId, selectedDepot, startDate, endDate, firstEffectSuccess]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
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
            (value.startDate !== undefined && value.startDate !== startDate) ||
            (value.endDate !== undefined && value.endDate !== endDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDepot(value.selectedDepot);
            setSelectedRegion(value.selectedRegion);
            setStartDate(value.startDate);
            setEndDate(value.endDate);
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
                ) : showValidationMessage || !hasRequiredFilters() ? (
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
                    <div className="box-body select-none">No data found</div>
                )}
            </div>
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
