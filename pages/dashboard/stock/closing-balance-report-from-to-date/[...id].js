// pages\dashboard\sales\dashboard\tasmac-closing-balance-report\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import LocationDateFilter from '@/shared/filters/filter-region-district-shop-date/location-dateFilter';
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
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [abortController, setAbortController] = useState(null);
    //const [combinedRows, setCombinedRows] = useState([]);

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
                        console.error("Server error:", data);
                        setError(`Report with ID ${reportId[0]} not found`);
                    } else {
                        setFirstEffectSuccess(true);
                        setError("");
                    }
                } catch (error) {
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

                const selectedParam = {
                    p_reportId: Number(reportId[0]),
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                    p_startDate: startDate,
                    p_endDate: endDate
                };

                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(101, selectedParam, { signal });
                console.log("chartdata:", data);

                if (data.data) {
                    setError("");
                    setAllData1(data.data[1]);
                    // const combinedRows1 = data.data[1].map((order, index) => ({
                    //     ...order,
                    //     ...data.data[2][index],
                    //     ...data.data[3][index],
                    //     ...data.data[4][index],
                    // }));
                    // setCombinedRows(combinedRows1);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else {
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        if (reportId && reportId[0] && firstEffectSuccess &&
            selectedRegion !== null && selectedRegion !== undefined &&
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined &&
            startDate !== null && startDate !== undefined &&
            endDate !== null && endDate !== undefined) {
            fetchData();
        }
    }, [refreshKey, firstEffectSuccess, reportId, selectedRegion, selectedDistrict, selectedShopNo, startDate, endDate]);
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
            (value.selectedDistrict !== undefined && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion !== undefined && value.selectedRegion !== selectedRegion) ||
            (value.selectedShopNo !== undefined && value.selectedShopNo !== selectedShopNo) ||
            (value.startDate !== undefined && value.startDate !== startDate) ||
            (value.endDate !== undefined && value.endDate !== endDate)
        ) {
            console.log("handleFilterChange filter values success: ", value);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedRegion(value.selectedRegion);
            setSelectedShopNo(value.selectedShopNo);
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

            <LocationDateFilter
                onFilterChange={handleFilterChange}
                loading={isLoading}
                handleCancelFetch={handleCancelFetch}
            />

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
