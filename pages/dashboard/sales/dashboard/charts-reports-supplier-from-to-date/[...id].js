// pages/dashboard/sales/dashboard/charts-reports-supplier-date/[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import ExactSearch from '@/component/searchFunctions/exactSearch';
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorModal from '@/component/modals/errorModal';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import StaticDropdownFilter from '@/component/staticDropdown/staticDropdown';
import DateFilter from '@/shared/filters/dateFilter';
import { getErrorMessage } from '@/component/error-handling/error-handler';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import { checkAndHandleSession } from '@/shared/auth/commonSessionAuth';

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [error1, setError1] = useState(null);
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [supplierList, setSupplierList] = useState([]);
    const [selectedSupplier, setSelectedSupplier] = useState(0);
    const [supplierId, setSupplierId] = useState(null);
    const [supplierName, setSupplierName] = useState("");
    const [abortController, setAbortController] = useState(null); // State to store AbortController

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
                        setFirstEffectSuccess(true); // Mark success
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
        let intervalId;

        const fetchData = async () => {
            const id = localStorage.getItem("loginSupplierId");
            const name = localStorage.getItem("loginSupplierName");
            // Update state with fetched values
            setSupplierId(id);
            setSupplierName(name);
            // Validate supplierId
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }
        };
        // Fetch data immediately and start checking at intervals
        fetchData();
        intervalId = setInterval(fetchData, 1000); // Check every 1 second
        // Cleanup interval when the component unmounts
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            setError1("");
            try {
                const data = await fetchDynamicData(12);
                console.log("supplier list:", data);
                if (data.data[0]) {
                    setSupplierList(data.data || []);
                    setError1("No Suppliers found.");
                    console.log(error1);
                } else if (data.response) {
                    console.error(`  ${reportId} Application error:`, data?.response?.data);
                    setError1(data?.response?.data);
                    console.log(error1);
                } else {
                    console.error(`${reportId} Server error:`, data.message);
                    setError1(data.message);
                    console.log(error1);
                }
            } catch (error) {
                setError1("Failed to fetch Suppliers.");
                console.log(error1);
                console.log(error);
            }
        };
        if (supplierId === "0" || supplierId === 0) {
            fetchData();
        }
    }, [supplierId]);

    useEffect(() => {
        if (!firstEffectSuccess) return;
        const fetchData = async () => {
            // Exit if startDate or endDate is unavailable
            if (!startDate || !endDate) {
                console.log("Missing startDate or endDate. Exiting fetchData.");
                return;
            }
            setIsLoading(true);
            setError(null);

            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                const selectedParam = supplierId > 0
                    ? {
                        p_reportId: Number(reportId),
                        p_supplierId: Number(supplierId),
                        p_startDate: (startDate),
                        p_endDate: (endDate),
                    }
                    :
                    {
                        p_reportId: Number(reportId),
                        p_supplierId: Number(selectedSupplier),
                        p_startDate: (startDate),
                        p_endDate: (endDate),
                    };

                console.log("Selected Param (before API call):", selectedParam);
                const data = await fetchDynamicData(194, selectedParam, { signal });
                console.log(`chartdata ${reportId} :`, data);
                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setTempData(data);
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    setIsClient(true);
                } else if (data.response) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (reportId && reportId[0] && startDate && endDate && supplierId >= 0) {
            fetchData();
        }
    }, [refreshKey, reportId, selectedSupplier, startDate, endDate, supplierId, firstEffectSuccess]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleChartSearch = (event) => {
        setSearchQuery(event.target.value);
        if (tempData && tempData.data[3]) {
            const searchData = tempData.data[3];
            const filteredData = SearchData(searchData, event.target.value);
            // Create a copy of chartData
            const updatedData = { ...tempData, data: [...tempData.data] };
            updatedData.data[3] = filteredData;
            setTempData(updatedData);
        } else {
            console.error("jsonStorage or required data does not exist.");
        }
    };

    const handleFilterSearch = (values) => {
        if (tempData && tempData.data[3]) {
            let searchData = tempData.data[3];
            let combinedResults = [];

            if (values.filterSelection && values.filterSelection.length > 0 && values.filterSelection[0].value !== "") {
                // Apply filtering for each value in filterSelection and combine results
                values.filterSelection.forEach(filter => {
                    const filteredData = ExactSearch(searchData, filter.value);
                    combinedResults = [...combinedResults, ...filteredData];
                });
                combinedResults = [...new Set(combinedResults)]; // Remove duplicates from combinedResults if necessary
            } else {
                combinedResults = searchData; // If no filters, use the original data
            }
            const updatedData = { ...tempData, data: [...tempData.data] }; // Create a copy of tempData
            updatedData.data[3] = combinedResults;
            setTempData(updatedData);
        } else {
            console.error("jsonStorage or required data does not exist.");
        }
    };

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate || endDate !== value.endDate) {
            setStartDate(value.startDate);
            setEndDate(value.endDate);
            setFilterReset(prevKey => prevKey + 1);
        }
    };

    const handleSupplierSelection = async (values) => {
        // Check if the values have changed
        if (selectedSupplier !== values.value) {
            setSelectedSupplier(values.value);
            setFilterReset(prevKey => prevKey + 1);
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
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            </div>
            <DateFilter onFilterChange={handleFilterChange} loading={isLoading} handleCancelFetch={handleCancelFetch} />
            {
                supplierId > 0 ? (
                    <div className="box box-body flex-row justify-between z-10 border-none drop-shadow-lg select-none">
                        <span className="font-semibold text-gray-700">
                            Supplier Name: <span className="text-blue-600">{supplierName}</span>
                        </span>
                    </div>
                ) : (
                    supplierList.length > 0 && (
                        <div className="box box-body flex-row justify-between z-10 border-none drop-shadow-lg select-none">
                            <GenericDropdown
                                classProp="min-w-40"
                                data={supplierList}
                                valueKey="supplierId" // Key in data to be used as value
                                labelKey="supplierName" // Key in data to be used as label
                                placeholder="--Select Supplier--"
                                onSelectionChange={handleSupplierSelection}
                            />
                        </div>
                    )
                )
            }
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
ReportPage.layout = "Contentlayout";
export default ReportPage;
