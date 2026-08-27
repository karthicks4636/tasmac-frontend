// pages\dashboard\sales\dashboard\tasmac-closing-balance-report\[...id].js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
// import SearchData from "@/component/searchFunction";
// import ExactSearch from '@/component/searchFunctions/exactSearch';
// import MultiColorButton from "@/component/multicolorButton";
// import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import FilterRegionDistrictShop from '@/shared/filters/filter-region-district-shop';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import DateFilter from '@/shared/filters/startDate-Filter';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [startDate, setStartDate] = useState(null);
    //const [endDate, setEndDate] = useState(null);
    const [srmId, setSrmId] = useState([]);
    const [srmName, setSrmName] = useState("");
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [tempSelection, setTempSelection] = useState({
        regionId: 0,
        districtId: 0,
        shopNo: 0
    });
    const [isButtonVisible, setIsButtonVisible] = useState(0);
    const [dmId, setDmId] = useState(0);
    const [districtName, setDistrictName] = useState("");
    const [srmNo, setSrmNo] = useState("");
    const [districtId, setDistrictId] = useState([]);
    const [shopNo, setShopNo] = useState([]);
    const [combinedRows, setCombinedRows] = useState([]);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            if (reportId) {
                try {
                    // const data = await DashboardGetAvailableReports(reportId[0]);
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
                        setFirstEffectSuccess(true); // Mark success
                        setError("");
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

            const id = localStorage.getItem('srmId');
            setSrmId(Number(id));
            const name = localStorage.getItem("srmName");
            setSrmName(name);
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }

        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        let intervalId;
        const fetchData = async () => {

            const id = localStorage.getItem('dmId');
            setDmId(Number(id));
            const name = localStorage.getItem("dmName");
            setDistrictName(name);
            if (id) {
                if (intervalId) clearInterval(intervalId);
            }

        };
        fetchData();
        intervalId = setInterval(fetchData, 1000);
        return () => {
            if (intervalId) clearInterval(intervalId);
        };
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await fetchDynamicData(9);

                console.log("region dropdown", data);
                if (data.data) {
                    setSrmNo(data.data);
                } else if (data.response && data.status === false) {
                    console.error("region dropdown error:", data?.response?.data);
                } else {
                    console.error("region dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const params = srmId > 0 ? {
                    p_regionId: Number(srmId)
                } : {
                    p_regionId: Number(tempSelection.regionId)
                };

                const data = await fetchDynamicData(8, params);
                console.log("district dropdown", data.data);
                if (data.data) {
                    setDistrictId(data.data);
                } else if (data.response && data.status === false) {
                    console.error("district dropdown error:", data?.response?.data);
                } else {
                    console.error("district dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        if (tempSelection.regionId || srmId) {
            fetchData();
        }
    }, [tempSelection.regionId, srmId]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const params = dmId > 0 ? {
                    p_districtId: Number(dmId)
                } : {
                    p_districtId: Number(tempSelection.districtId)
                };

                const data = await fetchDynamicData(11, params);
                console.log("shop dropdown", data);
                setShopNo(data.data[0] || []);
                if (data.data) {
                    setShopNo(data.data);
                } else if (data.response && data.status === false) {
                    console.error("shop dropdown error:", data?.response?.data);
                } else {
                    console.error("shop dropdown error:", data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
        };
        if (tempSelection.districtId || dmId) {
            fetchData();
        }
    }, [tempSelection.districtId, dmId]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            // if (!firstEffectSuccess) {
            //     return;
            // }
            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                const selectedParam = srmId > 0
                    ?
                    {
                        p_reportId: Number(reportId[0]),
                        p_regionId: Number(srmId),
                        p_districtId: Number(selectedDistrict),
                        p_shopNo: Number(selectedShopNo),
                        p_startDate: (startDate)

                    }
                    : dmId > 0 ?
                        {
                            p_reportId: Number(reportId[0]),
                            p_regionId: Number(0),
                            p_districtId: Number(dmId),
                            p_shopNo: Number(selectedShopNo),
                            p_startDate: (startDate)

                        }
                        :
                        {
                            p_reportId: Number(reportId[0]),
                            p_regionId: Number(selectedRegion),
                            p_districtId: Number(selectedDistrict),
                            p_shopNo: Number(selectedShopNo),
                            p_startDate: (startDate)

                        };
                console.log("param log before API call:", selectedParam);
                const data = await fetchDynamicData(110, selectedParam, { signal });
                console.log("chartdata:", data);
                if (data.data) {
                    setError("");
                    setAllData1(data.data[1]);
                    const combinedRows1 = data.data[1].map((order, index) => ({
                        ...order,
                        ...data.data[2][index],
                        ...data.data[3][index],
                        ...data.data[4][index],

                    }));
                    setIsButtonVisible(1);
                    setCombinedRows(combinedRows1);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[7][0].title)[0].chartTitle);
                    setIsClient(true);
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else { //  if (data?.message && data.status === false)
                    console.error("Server error:", data.message);
                    setError(data.message);
                }
            }
            catch (error) {
                console.error(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        if (reportId && reportId[0] && firstEffectSuccess && startDate && srmId >= 0 && dmId >= 0) {
            // console.log("srm:", srmId, "dmId:", dmId);
            fetchData();
        }
    }, [refreshKey, firstEffectSuccess, reportId, selectedRegion, srmId, dmId, selectedDistrict, selectedShopNo, startDate]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleFilterChange = (value) => {
        if (startDate !== value.startDate /* || endDate !== value.endDate */) {
            setStartDate(value.startDate);
            // setEndDate(value.endDate);
        }
        if (
            tempSelection.districtId !== selectedDistrict ||
            tempSelection.regionId !== selectedRegion ||
            tempSelection.shopNo !== selectedShopNo
        ) {
            setSelectedDistrict(tempSelection.districtId);
            setSelectedRegion(tempSelection.regionId);
            setSelectedShopNo(tempSelection.shopNo);
        }
    };

    const handleRegionDistrictShopFilterChange = async (values) => {
        // Check if the values have changed
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedRegion !== values.selectedRegion ||
            selectedShopNo !== values.selectedShopNo
        ) {
            // setSelectedDistrict(values.selectedDistrict);
            // setSelectedRegion(values.selectedRegion);
            // setSelectedShopNo(values.selectedShopNo);
            setTempSelection({
                regionId: values.selectedRegion,
                districtId: values.selectedDistrict,
                shopNo: values.selectedShopNo,
            });
        }
    };

    const handleDistrictSelection = (values) => {
        setShopNo([]);
        // setSelectedDistrict(values.value);
        // setSelectedShopNo(0);
        setTempSelection((prev) => ({
            regionId: prev.regionId,
            districtId: values.value,
            shopNo: 0,
        }));
    };

    const handleShopSelection = (values) => {
        // setSelectedShopNo(values.value);
        setTempSelection((prev) => ({
            regionId: prev.regionId,
            districtId: prev.districtId,
            shopNo: values.value,
        }));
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
                {/*<MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Go to Map"
                    buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/sales/map/sales-report-8/")}
                />*/}
            </div>
            <DateFilter onFilterChange={handleFilterChange} loading={isLoading} handleCancelFetch={handleCancelFetch} />

            {srmId === 0 && dmId === 0 ? (

                <FilterRegionDistrictShop onFilterChange={handleRegionDistrictShopFilterChange} />
            ) : null}

            {srmId > 0 ? (<>
                <div className='box box-body z-30 flex-row justify-start items-center gap-8 border-none drop-shadow-lg'>
                    {/* Div for Region Name */}

                    <span className="font-semibold text-gray-700"> Region Name:
                        <span className="text-blue-600"> {srmName}</span>
                    </span>

                    {/* Div for Dropdowns */}
                    {districtId.length > 0 && srmId !== 0 ? (
                        <>
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={districtId}
                                valueKey="districtId" // Key in data to be used as value
                                labelKey="districtName" // Key in data to be used as label
                                placeholder="--Select District--"
                                onSelectionChange={handleDistrictSelection}
                            />

                            {/* Shop Number Dropdown */}
                            {selectedDistrict && shopNo.length > 0 ? (
                                <GenericDropdown
                                    classProp={`min-w-40`}
                                    data={shopNo}
                                    valueKey="shopNo" // Key in data to be used as value
                                    labelKey="shopNo" // Key in data to be used as label
                                    placeholder="--Select Shop Number--"
                                    onSelectionChange={handleShopSelection}
                                />
                            ) : null}
                        </>
                    ) : null}
                </div>
            </>
            ) : null}

            {dmId > 0 && srmId === 0 && (
                <>
                    <div className='box box-body z-30 flex-row justify-start items-center gap-8 border-none drop-shadow-lg'>
                        {/* District Name */}
                        <span className="font-semibold text-gray-700"> District Name:
                            <span className="text-blue-600"> {districtName}</span>
                        </span>

                        {/* Shop Number Dropdown */}
                        {dmId && shopNo.length > 0 ? (
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={shopNo}
                                valueKey="shopNo" // Key in data to be used as value
                                labelKey="shopNo" // Key in data to be used as label
                                placeholder="--Select Shop Number--"
                                onSelectionChange={handleShopSelection}
                            />
                        ) : null}
                    </div>
                </>
            )}

            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                {isLoading ? (
                    <div className="box-body"><Loader /></div>
                ) : error ? (
                    <ErrorMessageBox errorMessage={error} />
                ) : combinedRows.length > 0 /* && allData2.length > 0 && allData3.length > 0 && allData4.length > 0  */ ? (

                    <MuiDataGrid
                        columns={columns1}
                        rows={combinedRows}
                        pageTitle={pageTitle}
                        isRefreshed={handleRefresh}
                        isButtonVisible
                    // onSearch={chartData?.data && chartData?.data[3]}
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
