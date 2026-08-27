// pages\dashboard\sales\dashboard\overall-dashboard.js
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from "next/router";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import CancelIcon from '@mui/icons-material/Cancel';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import RefreshIcon from '@mui/icons-material/Refresh';

const ReportPage = () => {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [allData3, setAllData3] = useState([]);
    const [allData4, setAllData4] = useState([]);
    const [chartData1, setChartData1] = useState({});
    const [chartData2, setChartData2] = useState({});
    const [chartData3, setChartData3] = useState({});
    const [chartData4, setChartData4] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading1, setIsLoading1] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [isLoading3, setIsLoading3] = useState(false);
    const [isLoading4, setIsLoading4] = useState(false);
    const [columns1, setColumns1] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [columns3, setColumns3] = useState([]);
    const [columns4, setColumns4] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle3, setPageTitle3] = useState("");
    const [pageTitle4, setPageTitle4] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [error1, setError1] = useState(null);
    const [error2, setError2] = useState(null);
    const [error3, setError3] = useState(null);
    const [error4, setError4] = useState(null);
    const [srmId1, setSrmId1] = useState([]);
    const [srmId, setSrmId] = useState(null);
    const [srmName, setSrmName] = useState(null);
    const [districtId, setDistrictId] = useState([]);
    const [shopNo, setShopNo] = useState([]);
    const [dmId, setDmId] = useState(null);
    const [districtName, setDistrictName] = useState("");
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedShopNo, setSelectedShopNo] = useState(0);
    const [toggleDays, setToggleDays] = useState(true);
    // Temporary state for selected values
    const [tempSelection, setTempSelection] = useState({
        regionId: 0,
        districtId: 0,
        shopNo: 0
    });
    const [abortController, setAbortController] = useState(null); // State to store AbortController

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
            setIsLoading(true);
            setError("");
            try {
                const data = await fetchDynamicData(9);

                console.log("region dropdown", data);
                if (data.data) {
                    setSrmId1(data.data);
                } else if (data.response && data.status === false) {
                    console.error("region dropdown error:", data?.response?.data);
                } else {
                    console.error("region dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch regions.");
                console.log(error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    useEffect(() => {

        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const params = srmId > 0 ?
                    { p_regionId: Number(srmId) } :
                    { p_regionId: Number(tempSelection.regionId) };
                const data = await fetchDynamicData(8, params);
                console.log("district dropdown", data.data);
                if (data.data) {
                    setDistrictId(
                        data.data && data.data.length > 0 ?
                            [
                                { districtId: "0", districtName: "All Districts" },
                                ...data.data.map((shop) => ({
                                    districtId: shop.districtId,
                                    districtName: shop.districtName
                                }))
                            ]
                            : []
                    );
                } else if (data.response && data.status === false) {
                    console.error("district dropdown error:", data?.response?.data);
                } else {
                    console.error("district dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch districts.");
                console.log(error);
            } finally {
                setIsLoading(false);
            }
        };
        if (tempSelection.regionId || srmId) {
            fetchData();
        }
    }, [tempSelection.regionId, srmId, refreshKey]);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError("");
            try {
                const params =
                    dmId > 0 ?
                        { p_districtId: Number(dmId) } :
                        { p_districtId: Number((tempSelection.districtId)) };

                const data = await fetchDynamicData(11, params);
                console.log("shop dropdown", [
                    { shopId: 0, shopNo: "All Shops" },
                    ...data.data.map((shop) => ({
                        shopId: Number(shop.shopNo),
                        shopNo: shop.shopNo
                    }))
                ]);
                if (data.data) {
                    // setShopNo(data.data);
                    setShopNo(
                        data.data && data.data.length > 0 ?
                            [
                                { shopId: "0", shopNo: "All Shops" },
                                ...data.data.map((shop) => ({
                                    shopId: shop.shopNo,
                                    shopNo: shop.shopNo
                                }))
                            ]
                            : []
                    );
                } else if (data.response && data.status === false) {
                    console.error("shop dropdown error:", data?.response?.data);
                } else {
                    console.error("shop dropdown error:", data.message);
                }
            } catch (error) {
                setError("Failed to fetch shops.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        if (tempSelection.districtId || dmId) {
            fetchData();
        }
    }, [tempSelection.districtId, dmId, refreshKey]);

    useEffect(() => {
        const fetchData = async (isInitialLoad = false) => {
            setIsLoading1(true);
            setIsLoading2(true);
            setIsLoading3(true);
            setIsLoading4(true);

            try {
                const controller = new AbortController();
                setAbortController(controller); // Store controller for cancellation
                const signal = controller.signal;
                
                const params1 = srmId > 0 ? {
                    p_reportId: 184,
                    p_regionId: Number(srmId),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                }
                    : dmId > 0 ? {
                        p_reportId: 184,
                        p_regionId: Number(selectedRegion),
                        p_districtId: Number(dmId),
                        p_shopNo: Number(selectedShopNo),
                    } :
                        {
                            p_reportId: 184,
                            p_regionId: Number(selectedRegion),
                            p_districtId: Number(selectedDistrict),
                            p_shopNo: Number(selectedShopNo),
                        };
                const params2 = srmId > 0 ? {
                    p_reportId: 185,
                    p_regionId: Number(srmId),
                    p_districtId: Number(selectedDistrict),
                    p_shopNo: Number(selectedShopNo),
                }
                    : dmId > 0 ? {
                        p_reportId: 185,
                        p_regionId: Number(selectedRegion),
                        p_districtId: Number(dmId),
                        p_shopNo: Number(selectedShopNo),
                    } :
                        {
                            p_reportId: 185,
                            p_regionId: Number(selectedRegion),
                            p_districtId: Number(selectedDistrict),
                            p_shopNo: Number(selectedShopNo),
                        };
                const params3 = srmId > 0 ? {
                    p_reportId: 186,
                    p_regionId: Number(srmId),
                }
                    : dmId > 0 ? {
                        p_reportId: 186,
                        p_regionId: Number(selectedRegion),
                    } :
                        {
                            p_reportId: 186,
                            p_regionId: Number(selectedRegion),
                        };
                const params4 = srmId > 0 ? {
                    p_reportId: 187,
                    p_districtId: Number(selectedDistrict),
                }
                    : dmId > 0 ? {
                        p_reportId: 187,
                        p_districtId: Number(dmId),
                    } :
                        {
                            p_reportId: 187,
                            p_districtId: Number(selectedDistrict),
                        };
                        console.log("params1 :" , params1);
                        console.log("params2 :" , params2);
                        console.log("params3 :" , params3);
                        console.log("params4 :" , params4);

                const [data1, data2, data3, data4] = await Promise.all([
                    fetchDynamicData(98, params1, { signal }),
                    fetchDynamicData(98, params2, { signal }),
                    fetchDynamicData(112, params3, { signal }),
                    fetchDynamicData(114, params4, { signal })
                ]);

                if (data1.data) {
                    console.log("ChartData 184: ", data1);
                    setAllData1(data1.data[1]);
                    setColumns1(JSON.parse(data1.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data1.data[4][0].title)[0].chartTitle);
                    setChartData1(data1.data[3]);
                    setIsClient(true);
                    setError1("");
                } else {
                    setError1(data1?.response?.data || data1.message === "canceled" ? "" : data1.message);
                }

                if (data2.data) {
                    console.log("ChartData 185: ", data2);
                    setAllData2(data2.data[1]);
                    setColumns2(JSON.parse(data2.data[0][0].reportHeaders));
                    // setPageTitle(JSON.parse(data2.data[4][0].title)[0].chartTitle);
                    setChartData2(data2.data[3]);
                    setIsClient(true);
                    setError2("");
                } else {
                    setError2(data2?.response?.data || data2.message === "canceled" ? "" : data2.message);
                }

                if (data3.data) {
                    console.log("ChartData 186: ", data3);
                    setAllData3(data3.data[1]);
                    setColumns3(JSON.parse(data3.data[0][0].reportHeaders));
                    setPageTitle3(JSON.parse(data3.data[4][0].title)[0].chartTitle);
                    setChartData3(data3.data[3]);
                    setIsClient(true);
                    setError3("");
                } else {
                    setError3(data3?.response?.data || data3.message === "canceled" ? "" : data3.message);
                }

                if (data4.data) {
                    console.log("ChartData 187: ", data4);
                    setAllData4(data4.data[1]);
                    setColumns4(JSON.parse(data4.data[0][0].reportHeaders));
                    setPageTitle4(JSON.parse(data4.data[4][0].title)[0].chartTitle);
                    setChartData4(data4.data[3]);
                    setIsClient(true);
                    setError4("");
                } else {
                    setError4(data4?.response?.data || data4.message === "canceled" ? "" : data4.message);
                }
            } catch (error) {
                console.log(error);
            } finally {
                setIsLoading1(false);
                setIsLoading2(false);
                setIsLoading3(false);
                setIsLoading4(false);
            }
        };

        if (selectedRegion >= 0 && selectedDistrict >= 0 && selectedShopNo >= 0
            && srmId >= 0 && dmId >= 0 && srmId != null && dmId != null) {
            fetchData(true); // Initial load
        }
        const interval = setInterval(() => {
            fetchData(); // Subsequent updates
        }, 300000); // 5 minute interval

        return () => { clearInterval(interval); abortController?.abort(); }; // Cleanup interval on component unmount

        // return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    }, [selectedRegion, selectedDistrict, selectedShopNo, dmId, srmId, refreshKey]);

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading1(false); // Reset loading state
            setIsLoading2(false);
            setIsLoading3(false);
            setIsLoading4(false);
        }
        setRefreshKey(prevKey => prevKey + 1); // Keep the refreshKey unchanged
    };

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleToggleDays = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setToggleDays(prevKey => prevKey === true ? false : true);
    };

    const handleFilterChange = (values) => {

        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedRegion !== values.selectedRegion ||
            selectedShopNo !== values.selectedShopNo
        ) {
            // setSelectedDistrict(values.selectedDistrict);
            // setSelectedRegion(values.selectedRegion);
            // setSelectedShopNo(values.selectedShopNo);
            console.log("handleFilterChange filter values2: ", values);
            setTempSelection({
                regionId: values.selectedRegion,
                districtId: values.selectedDistrict,
                shopNo: values.selectedShopNo,
            });
        }
    };

    const handleRegionSelection = (region) => {
        // Update temporary selection only
        setTempSelection((prev) => ({
            ...prev,
            regionId: region.regionId,
            districtId: 0, // Reset district and shop selection when region changes
            shopNo: 0,
        }));
        setDistrictId(0); // Clear districts when a new region is selected
        setShopNo(0); // Clear shops when a new region is selected
    };

    const handleDistrictSelection = (values) => {
        setShopNo([]);
        // Update temporary selection only
        setTempSelection((prev) => ({
            regionId: prev.regionId,
            districtId: values.value,
            shopNo: 0,
        }));
    };

    const handleShopSelection = (values) => {
        // Update temporary selection only
        setTempSelection((prev) => ({
            regionId: prev.regionId,
            districtId: prev.districtId,
            shopNo: values.value,
        }));
    };

    const handleSubmit = () => {
        // Log the values before updating the main state

        console.log("Submitting values:", {
            selectedRegion: tempSelection.regionId,
            selectedDistrict: tempSelection.districtId,
            selectedShopNo: tempSelection.shopNo,
        });

        // Update main state with temporary values
        setSelectedRegion(tempSelection.regionId);
        setSelectedDistrict(tempSelection.districtId);
        setSelectedShopNo(tempSelection.shopNo);
    };

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                <div className="flex gap-2">
                    <MultiColorButton
                        key="map-button"
                        id="map-button-key"
                        label="Go to Map"
                        buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                        onClick={() => router.push("/dashboard/sales/map/sales-report-8/")}
                    />
                    <MultiColorButton
                        key="Refresh-button"
                        id="Refresh-button-key"
                        label="Refresh"
                        buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                        onClick={handleRefresh}
                    />
                </div>
            </div>
            {srmId === 0 && dmId === 0 ? (
                <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
                    {/* Region Buttons */}
                    {srmId1.length > 0 ?
                        (srmId1.map((region) => (
                            <MultiColorButton
                                key={region.regionId}
                                id={`${region.regionName}-button`}
                                label={region.regionName}
                                buttonColor={`${selectedRegion === region.regionId
                                    ? "bg-orange-600 hover:bg-orange-600"
                                    : "bg-orange-400 hover:bg-orange-300 active:scale-90"
                                    } w-auto min-w-28`}
                                // onClick={() => selectedRegion !== region.regionId ? handleRegionSelection(region) : null}
                                onClick={() => selectedRegion !== region.regionId ? handleRegionSelection(region) : null}
                            />
                        ))) : null}

                    {/* District Dropdown */}
                    {tempSelection.regionId !== 0 && districtId.length > 0 && (
                        <>
                            <GenericDropdown
                                classProp={`min-w-40`}
                                data={districtId}
                                valueKey="districtId" // Key in data to be used as value
                                labelKey="districtName" // Key in data to be used as label
                                placeholder="--Select District--"
                                onSelectionChange={handleDistrictSelection}
                            />
                        </>
                    )}

                    {/* Shop Number Dropdown */}
                    {tempSelection.districtId !== 0 && shopNo.length > 0 && (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={shopNo}
                            valueKey="shopId" // Key in data to be used as value
                            labelKey="shopNo" // Key in data to be used as label
                            placeholder="--Select Shop Number--"
                            onSelectionChange={handleShopSelection}
                        />
                    )}

                    {/* Button Section */}
                    <div className="flex flex-wrap gap-2">
                        <MultiColorButton
                            id="buttonSubmit"
                            label="Submit"
                            buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                            onClick={handleSubmit}
                            loading={isLoading1 || isLoading2 || isLoading3 || isLoading4}
                        />
                        {(isLoading1 || isLoading2 || isLoading3 || isLoading4) && (
                            <MultiColorButton
                                id="CancelSubmit"
                                label="Cancel"
                                buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                onClick={handleCancelFetch}
                                disabled={!isLoading1 || !isLoading2 || !isLoading3 || !isLoading4}
                                icon={<CancelIcon />}
                            />
                        )}
                    </div>
                </div>
            ) : null}

            {srmId > 0 ? (
                <>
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
                                {tempSelection.districtId && shopNo.length > 0 ? (
                                    <GenericDropdown
                                        classProp={`min-w-40`}
                                        data={shopNo}
                                        valueKey="shopId" // Key in data to be used as value
                                        labelKey="shopNo" // Key in data to be used as label
                                        placeholder="--Select Shop Number--"
                                        onSelectionChange={handleShopSelection}
                                    />
                                ) : null}
                            </>
                        ) : null}

                        {/* Button Section */}
                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label="Submit"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                // disabled={isSubmitDisabled}
                                loading={isLoading1 || isLoading2 || isLoading3 || isLoading4}
                            />
                            {(isLoading1 || isLoading2 || isLoading3 || isLoading4) && (
                                <MultiColorButton
                                    id="CancelSubmit"
                                    label="Cancel"
                                    buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                    onClick={handleCancelFetch}
                                    disabled={!isLoading1 || !isLoading2 || !isLoading3 || !isLoading4}
                                    // loading={!isLoading}
                                    icon={<CancelIcon />}
                                />
                            )}
                        </div>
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
                                valueKey="shopId" // Key in data to be used as value
                                labelKey="shopNo" // Key in data to be used as label
                                placeholder="--Select Shop Number--"
                                onSelectionChange={handleShopSelection}
                            />
                        ) : null}

                        {/* Button Section */}
                        <div className="flex flex-wrap gap-2">
                            <MultiColorButton
                                id="buttonSubmit"
                                label="Submit"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                // disabled={isSubmitDisabled}
                                loading={isLoading1 || isLoading2 || isLoading3 || isLoading4}
                            />
                            {(isLoading1 || isLoading2 || isLoading3 || isLoading4) && (
                                <MultiColorButton
                                    id="CancelSubmit"
                                    label="Cancel"
                                    buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                    onClick={handleCancelFetch}
                                    disabled={!isLoading1 || !isLoading2 || !isLoading3 || !isLoading4}
                                    // loading={!isLoading}
                                    icon={<CancelIcon />}
                                />
                            )}
                        </div>
                    </div>
                </>
            )}

            <div className='grid grid-cols-2 gap-2'>
                <div className="box"
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className='box-header'>
                        <h5 className='box-title flex justify-center'>Today</h5>
                    </div>
                    {isLoading1 ? (
                        <div className="box-body"><Loader /></div>
                    ) : error1 ? <ErrorMessageBox errorMessage={error1} />
                        : allData1.length > 0 ? (
                            <div className="box-body p-4 bg-white shadow rounded">
                                <table className="min-w-full border border-gray-300 text-left">
                                    <tbody>
                                        {columns1.map((column, index) => (
                                            <tr key={index} className={index % 2 === 0 ? "bg-gray-100 border-b border-gray-300" : "hover:bg-gray-50 border-b border-gray-300"}>
                                                <td className="px-4 py-3 text-gray-600 font-medium">{column.title}</td>
                                                <td className="px-4 py-3 text-gray-900">{allData1[0][column.field]}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="box-body">No data found</div>
                        )
                    }
                </div>
                <div className="box"
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className='box-header'>
                        <h5 className='box-title flex justify-center'>Yesterday</h5>
                    </div>
                    {isLoading2 ? (
                        <div className="box-body"><Loader /></div>
                    ) : error2 ? <ErrorMessageBox errorMessage={error2} />
                        : allData2.length > 0 ? (
                            <div className="box-body p-4 bg-white shadow rounded">
                                <table className="min-w-full border border-gray-300 text-left">
                                    <tbody>
                                        {columns2.map((column, index) => (
                                            <tr key={index} className={index % 2 === 0 ? "bg-gray-100 border-b border-gray-300" : "hover:bg-gray-50 border-b border-gray-300"}>
                                                <td className="px-4 py-3 text-gray-600 font-medium">{column.title}</td>
                                                <td className="px-4 py-3 text-gray-900">{allData2[0][column.field]}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="box-body">No data found</div>
                        )}
                </div>
                <div className="box"
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    {isLoading1 ? (
                        <div className="box-body"><Loader /></div>
                    ) : chartData1.length > 0 ? (
                        <div className="box-body p-4 bg-white shadow rounded">
                            <table className="min-w-full border-collapse border border-gray-300 text-left">
                                <thead>
                                    <tr className="bg-gray-100 border-b border-gray-300">
                                        <th className="px-4 py-2 text-gray-600 font-medium">Liquor Type</th>
                                        <th className="px-4 py-2 text-gray-600 font-medium">Bottle Count</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chartData1.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                                            <td className="px-4 py-2 border-r border-gray-200">{item.liquor_type}</td>
                                            <td className="px-4 py-2">{item.cases}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : error1 ? <ErrorMessageBox errorMessage={error1} />
                        : (
                            <div className="box-body">No data found</div>
                        )}
                </div>
                <div className="box"
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    {isLoading2 ? (
                        <div className="box-body"><Loader /></div>
                    ) : chartData2.length > 0 ? (
                        <div className="box-body p-4 bg-white shadow rounded">
                            <table className="min-w-full border-collapse border border-gray-300 text-left">
                                <thead>
                                    <tr className="bg-gray-100 border-b border-gray-300">
                                        <th className="px-4 py-2 text-gray-600 font-medium">Liquor Type</th>
                                        <th className="px-4 py-2 text-gray-600 font-medium">Bottle Count</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chartData2.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                                            <td className="px-4 py-2 border-r border-gray-200">{item.liquor_type}</td>
                                            <td className="px-4 py-2">{item.cases}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : error2 ? <ErrorMessageBox errorMessage={error2} />
                        : (
                            <div className="box-body">No data found</div>
                        )}
                </div>
                {selectedDistrict === 0 ?
                    <div className="box col-span-2"
                        style={{
                            border: "none",
                            boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                        }}>
                        <div className='box-header flex flex-wrap items-center justify-between'>
                            <h5 className='box-title'>{isLoading3 ? 'Loading...' : pageTitle3 ? pageTitle3 : "N/A"}</h5>
                            <MultiColorButton
                                key="district-toggle"
                                id="district-toggle-key"
                                label={toggleDays ? "Show Yesterday" : "Show Today"}
                                buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                                onClick={handleToggleDays}
                            />
                        </div>
                        {isLoading3 ? (
                            <div className="box-body"><Loader /></div>
                        ) : (toggleDays ? allData3.length > 0 : chartData3.length > 0) ? (
                            <>
                                <MuiDataGrid
                                    columns={columns3}
                                     //rows={allData3}
                                    rows={toggleDays ? allData3 : chartData3}
                                    pageTitle={pageTitle3}
                                    isRefreshed={handleRefresh}
                                // onSearch={allData3?.data}
                                />
                            </>
                        ) : error3 ? <ErrorMessageBox errorMessage={error3} />
                            : (
                                <div className="box-body">No data found</div>
                            )}
                    </div>
                    : null
                }
                {selectedDistrict !== 0 && selectedShopNo === 0 ?
                    <div className="box col-span-2"
                        style={{
                            border: "none",
                            boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                        }}>
                        <div className='box-header flex justify-between'>
                            <h5 className='box-title'>{isLoading4 ? 'Loading...' : pageTitle4 ? pageTitle4 : "N/A"}</h5>
                            <MultiColorButton
                                key="district-toggle"
                                id="district-toggle-key"
                                label={toggleDays ? "Show Yesterday" : "Show Today"}
                                buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                                onClick={handleToggleDays}
                            />
                        </div>
                        {isLoading4 ? (
                            <div className="box-body"><Loader /></div>
                        ) : (toggleDays ? allData4.length > 0 : chartData4.length > 0) ? (
                            <>
                                <MuiDataGrid
                                    columns={columns4}
                                    //rows={allData4}
                                    rows={toggleDays ? allData4 : chartData4}
                                    pageTitle={pageTitle4}
                                    isRefreshed={handleRefresh}
                                // onSearch={allData3?.data}
                                />
                            </>
                        ) : error4 ? <ErrorMessageBox errorMessage={error4} />
                            : (
                                <div className="box-body">No data found</div>
                            )}
                    </div>
                    : null
                }
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
