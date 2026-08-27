// pages\dashboard\sales\dashboard\overall-dashboard.js
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from "next/router";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import ReplyIcon from '@mui/icons-material/Reply';
import TodayIcon from '@mui/icons-material/Today';
import FilterRegionButtonsDistrictShopSubmitIndex from '@/shared/filters/filter-regionButtons-district-shop-submit/filter-region-district-shop-submit-index';

const ReportPage = () => {

    const router = useRouter();
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [allData3, setAllData3] = useState([]);
    const [allData4, setAllData4] = useState([]);
    const [chartData1, setChartData1] = useState({});
    const [chartData2, setChartData2] = useState({});
    const [chartData3, setChartData3] = useState({});
    const [chartData4, setChartData4] = useState({});
    const [chartTitle1, setChartTitle1] = useState("");
    const [chartTitle2, setChartTitle2] = useState("");
    const [chartTitle3, setChartTitle3] = useState("");
    const [chartTitle4, setChartTitle4] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading1, setIsLoading1] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [isLoading3, setIsLoading3] = useState(false);
    const [isLoading4, setIsLoading4] = useState(false);
    const [columns1, setColumns1] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [columns3, setColumns3] = useState([]);
    const [columns4, setColumns4] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [dateTitle, setDateTitle] = useState("");
    const [pageTitle2, setPageTitle2] = useState("");
    const [pageTitle3, setPageTitle3] = useState("");
    const [pageTitle4, setPageTitle4] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error1, setError1] = useState(null);
    const [error2, setError2] = useState(null);
    const [error3, setError3] = useState(null);
    const [error4, setError4] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedShopNo, setSelectedShopNo] = useState(null);
    const [toggleDays, setToggleDays] = useState(true);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

    // useEffect(() => {
    //     const fetchData = async () => {
    //         setIsLoading1(true);
    //         setIsLoading2(true);
    //         setIsLoading3(true);
    //         setIsLoading4(true);

    //         try {
    //             const controller = new AbortController();
    //             setAbortController(controller); // Store controller for cancellation
    //             const signal = controller.signal;

    //             const params1 = {
    //                 p_reportId: 184,
    //                 p_regionId: Number(selectedRegion),
    //                 p_districtId: Number(selectedDistrict),
    //                 p_shopNo: Number(selectedShopNo),
    //             };
    //             const params2 = {
    //                 p_reportId: 185,
    //                 p_regionId: Number(selectedRegion),
    //                 p_districtId: Number(selectedDistrict),
    //                 p_shopNo: Number(selectedShopNo),
    //             };
    //             const params3 = {
    //                 p_reportId: 186,
    //                 p_regionId: Number(selectedRegion),
    //             };
    //             const params4 = {
    //                 p_reportId: 187,
    //                 p_districtId: Number(selectedDistrict),
    //             };
    //             console.log("params1 :", params1);
    //             console.log("params2 :", params2);
    //             console.log("params3 :", params3);
    //             console.log("params4 :", params4);

    //             const [data1, data2, data3, data4] = await Promise.all([
    //                 fetchDynamicData(98, params1, { signal }),
    //                 fetchDynamicData(98, params2, { signal }),
    //                 fetchDynamicData(112, params3, { signal }),
    //                 fetchDynamicData(114, params4, { signal })
    //             ]);

    //             if (data1.data) {
    //                 console.log("ChartData 184: ", data1);
    //                 setAllData1(data1.data[1]);
    //                 setColumns1(JSON.parse(data1.data[0][0].reportHeaders));
    //                 setPageTitle(JSON.parse(data1.data[4][0].title)[0].chartTitle);
    //                 setChartData1(data1.data[3]);
    //                 setError1("");
    //             } else {
    //                 setError1(data1?.response?.data || data1.message === "canceled" ? "" : data1.message);
    //             }

    //             if (data2.data) {
    //                 console.log("ChartData 185: ", data2);
    //                 setAllData2(data2.data[1]);
    //                 setColumns2(JSON.parse(data2.data[0][0].reportHeaders));
    //                 setPageTitle2(JSON.parse(data2.data[4][0].title)[0].chartTitle);
    //                 setChartData2(data2.data[3]);
    //                 setError2("");
    //             } else {
    //                 setError2(data2?.response?.data || data2.message === "canceled" ? "" : data2.message);
    //             }

    //             if (data3.data) {
    //                 console.log("ChartData 186: ", data3);
    //                 setAllData3(data3.data[1]);
    //                 setColumns3(JSON.parse(data3.data[0][0].reportHeaders));
    //                 setPageTitle3(JSON.parse(data3.data[4][0].title)[0].chartTitle);
    //                 setChartData3(data3.data[3]);
    //                 setError3("");
    //             } else {
    //                 setError3(data3?.response?.data || data3.message === "canceled" ? "" : data3.message);
    //             }

    //             if (data4.data) {
    //                 console.log("ChartData 187: ", data4);
    //                 setAllData4(data4.data[1]);
    //                 setColumns4(JSON.parse(data4.data[0][0].reportHeaders));
    //                 setPageTitle4(JSON.parse(data4.data[4][0].title)[0].chartTitle);
    //                 setChartData4(data4.data[3]);
    //                 setError4("");
    //             } else {
    //                 setError4(data4?.response?.data || data4.message === "canceled" ? "" : data4.message);
    //             }
    //         } catch (error) {
    //             console.error(error);
    //         } finally {
    //             setIsLoading1(false);
    //             setIsLoading2(false);
    //             setIsLoading3(false);
    //             setIsLoading4(false);
    //         }
    //     };

    //     if (selectedRegion !== null && selectedRegion !== undefined &&
    //         selectedDistrict !== null && selectedDistrict !== undefined &&
    //         selectedShopNo !== null && selectedShopNo !== undefined) {
    //         fetchData(); // Initial load
    //     }
    //     const interval = setInterval(() => {
    //         fetchData(); // Subsequent updates
    //     }, 900000); // 15 minute interval

    //     return () => { clearInterval(interval); abortController?.abort(); }; // Cleanup interval on component unmount

    //     // return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    // }, [selectedRegion, selectedDistrict, selectedShopNo, refreshKey]);

    useEffect(() => {
        const fetchData = async () => {
            const controller = new AbortController();
            setAbortController(controller); // Store controller for cancellation
            const signal = controller.signal;

            // Define parameters
            const paramsList = [
                { id: 98, params: { p_reportId: 250, p_regionId: Number(selectedRegion), p_districtId: Number(selectedDistrict), p_shopNo: Number(selectedShopNo) }, setState: setAllData1, setColumns: setColumns1, setChartData: setChartData1, setChartTitle: setChartTitle1, setTitle: setPageTitle, setTitle2: setDateTitle, setError: setError1, setLoading: setIsLoading1 },
                { id: 98, params: { p_reportId: 251, p_regionId: Number(selectedRegion), p_districtId: Number(selectedDistrict), p_shopNo: Number(selectedShopNo) }, setState: setAllData2, setColumns: setColumns2, setChartData: setChartData2, setChartTitle: setChartTitle2, setTitle: setPageTitle2, setTitle2: null, setError: setError2, setLoading: setIsLoading2 },
                { id: 112, params: { p_reportId: 252, p_regionId: Number(selectedRegion) }, setState: setAllData3, setColumns: setColumns3, setChartData: setChartData3, setChartTitle: setChartTitle3, setTitle: setPageTitle3, setTitle2: null, setError: setError3, setLoading: setIsLoading3 },
                { id: 114, params: { p_reportId: 253, p_districtId: Number(selectedDistrict) }, setState: setAllData4, setColumns: setColumns4, setChartData: setChartData4, setChartTitle: setChartTitle4, setTitle: setPageTitle4, setTitle2: null, setError: setError4, setLoading: setIsLoading4 }
            ];

            console.log("paramList: ", paramsList);

            paramsList.forEach(async ({ id, params, setState, setColumns, setChartData, setTitle, setTitle2, setError, setLoading, setChartTitle }) => {
                setLoading(true);
                try {
                    const data = await fetchDynamicData(id, params, { signal });
                    console.log(`fetching data for report ${id}:`, data);

                    if (data?.data) {
                        setState(data.data[1]);
                        setColumns(JSON.parse(data.data[0][0].reportHeaders));
                        setTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                        const chartTitle2 = JSON.parse(data.data[4][0].title)[0].chartTitle2;
                        if (chartTitle2 && setTitle2) {
                            setTitle2(chartTitle2);
                        }
                        setChartData(data.data[3]);
                        setChartTitle(JSON.parse(data.data[2][0].chartHeaders));
                        setError("");
                    } else {
                        setError(data?.response?.data || data.message === "canceled" ? "" : data.message);
                    }
                } catch (error) {
                    console.error(`Error fetching data for report ${id}:`, error);
                    if (error.name !== "AbortError") setError(error.message);
                } finally {
                    setLoading(false);
                }
            });
        };

        if (selectedRegion !== null && selectedRegion !== undefined &&
            selectedDistrict !== null && selectedDistrict !== undefined &&
            selectedShopNo !== null && selectedShopNo !== undefined) {
            fetchData(); // Initial load
        }

        const interval = setInterval(() => {
            fetchData(); // Subsequent updates
        }, 900000); // 15-minute interval

        return () => {
            clearInterval(interval);
            abortController?.abort(); // Cleanup on unmount
        };
    }, [selectedRegion, selectedDistrict, selectedShopNo, refreshKey]);

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading1(false); // Reset loading state
            setIsLoading2(false);
            setIsLoading3(false);
            setIsLoading4(false);
        }
    };

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleToggleDays = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setToggleDays(prevKey => prevKey === true ? false : true);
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
            <Seo title={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "Tasmac"} />
            <PageHeader
                currentpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title items-center px-4 py-3 gap-2 border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                    {!isLoading1 && dateTitle ?
                        (<div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                            {dateTitle}
                        </div>)
                        : ""}
                </div>
                <MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Go to Map"
                    buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/sales/map/sales-report-8/")}
                    icon={<LocationOnRoundedIcon />}
                />
            </div>

            <FilterRegionButtonsDistrictShopSubmitIndex
                onFilterChange={handleFilterChange}
                loading={isLoading1 || isLoading2 || isLoading3 || isLoading4}
                handleCancelFetch={handleCancelFetch}
            />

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
                                                <td className="px-4 py-3 text-gray-900 text-right">{allData1[0][column.field] || 0}</td>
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
                                                <td className="px-4 py-3 text-gray-900 text-right">{allData2[0][column.field] || 0}</td>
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
                    ) : error1 ? <ErrorMessageBox errorMessage={error1} />
                        : chartData1.length > 0 ? (
                            <div className="box-body p-4 bg-white shadow rounded">
                                <table className="min-w-full border border-gray-300 text-left">
                                    <thead>
                                        <tr className="bg-gray-100 border-b border-gray-300">
                                            <th className="px-4 py-2 text-gray-600 font-bold text-center">Liquor Type</th>
                                            <th className="px-4 py-2 text-gray-600 font-bold text-center">Bottle Count</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {chartData1.map((item, index) => (
                                            <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                                                <td className="px-4 py-2 border-r border-gray-200">{item.liquor_type}</td>
                                                <td className="px-4 py-2">{item.bottles}</td>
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
                    {isLoading2 ? (
                        <div className="box-body"><Loader /></div>
                    ) : error2 ? <ErrorMessageBox errorMessage={error2} />
                        : chartData2.length > 0 ? (
                            <div className="box-body p-4 bg-white shadow rounded">
                                <table className="min-w-full border border-gray-300 text-left">
                                    <thead>
                                        <tr className="bg-gray-100 border-b border-gray-300">
                                            <th className="px-4 py-2 text-gray-600 font-bold text-center">Liquor Type</th>
                                            <th className="px-4 py-2 text-gray-600 font-bold text-center">Bottle Count</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {chartData2.map((item, index) => (
                                            <tr key={index} className="hover:bg-gray-50 border-b border-gray-200">
                                                <td className="px-4 py-2 border-r border-gray-200">{item.liquor_type}</td>
                                                <td className="px-4 py-2">{item.bottles}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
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
                                icon={toggleDays ? <ReplyIcon /> : <TodayIcon />}
                            />
                        </div>
                        {isLoading3 ? (
                            <div className="box-body"><Loader /></div>
                        ) : (toggleDays ? allData3.length > 0 : chartData3.length > 0) ? (
                            <>
                                <MuiDataGrid
                                    columns={columns3}
                                    // rows={allData3}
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
                                    // rows={allData4}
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
