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
import FilterButtonRegionDistrictShopSubmitIndex from '@/shared/filters/filter-button-region-district-shop-submit/filter-button-region-district-shop-submit-index';
import FilterButtonRegionDistrictDepotSubmitIndex from '@/shared/filters/filter-button-region-district-depot-submit/filter-button-region-district-depot-submit-index';

const ReportPage = () => {
    const router = useRouter();
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [allData2, setAllData2] = useState([]);
    const [allData3, setAllData3] = useState([]);
    const [allData4, setAllData4] = useState([]);
    const [allData5, setAllData5] = useState([]);
    const [chartData1, setChartData1] = useState({});
    const [chartData2, setChartData2] = useState({});
    const [chartData3, setChartData3] = useState({});
    const [chartData4, setChartData4] = useState({});
    const [chartData5, setChartData5] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    // const [isLoading, setIsLoading] = useState(false);
    const [isLoading1, setIsLoading1] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [isLoading3, setIsLoading3] = useState(false);
    const [isLoading4, setIsLoading4] = useState(false);
    const [isLoading5, setIsLoading5] = useState(false);
    const [columns1, setColumns1] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [columns3, setColumns3] = useState([]);
    const [columns4, setColumns4] = useState([]);
    const [columns5, setColumns5] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [pageTitle3, setPageTitle3] = useState("");
    const [pageTitle4, setPageTitle4] = useState("");
    const [pageTitle5, setPageTitle5] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [error1, setError1] = useState(null);
    const [error2, setError2] = useState(null);
    const [error3, setError3] = useState(null);
    const [error4, setError4] = useState(null);
    const [error5, setError5] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [toggleDays, setToggleDays] = useState(true);
    const [abortController, setAbortController] = useState(null); // State to store AbortController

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

                const params1 = {
                    // p_reportId: 404,
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_depotId: Number(selectedDepot),
                };
                const params2 = {
                    //p_reportId: 405,
                    p_regionId: Number(selectedRegion),
                    p_districtId: Number(selectedDistrict),
                    p_depotId: Number(selectedDepot),
                };
                const params3 = {
                    // p_reportId: 406,
                    p_regionId: Number(selectedRegion),
                };
                const params4 = {
                    // p_reportId: 407,
                    p_districtId: Number(selectedDistrict),
                };
                const params5 = {
                    // p_reportId: 408,
                    p_depotId: Number(selectedDepot),
                };

                const [data1, data2, data3, data4, data5] = await Promise.all([
                    fetchDynamicData(127, params1, { signal }),
                    fetchDynamicData(128, params2, { signal }),
                    fetchDynamicData(124, params3, { signal }),
                    fetchDynamicData(125, params4, { signal }),
                    fetchDynamicData(126, params5, { signal })
                ]);

                if (data1.data) {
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
                    setAllData2(data2.data[1]);

                    setColumns2(JSON.parse(data2.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data2.data[4][0].title)[0].chartTitle);
                    setChartData2(data2.data[3]);
                    setIsClient(true);
                    setError2("");
                } else {
                    setError2(data2?.response?.data || data2.message === "canceled" ? "" : data2.message);
                }

                if (data3.data) {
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
                    setAllData4(data4.data[1]);
                    setColumns4(JSON.parse(data4.data[0][0].reportHeaders));
                    setPageTitle4(JSON.parse(data4.data[4][0].title)[0].chartTitle);
                    setChartData4(data4.data[3]);
                    setIsClient(true);
                    setError4("");
                } else {
                    setError4(data4?.response?.data || data4.message === "canceled" ? "" : data4.message);
                }

                if (data5.data) {
                    setAllData5(data5.data[1]);
                    console.log("params", data5);
                    setColumns5(JSON.parse(data5.data[0][0].reportHeaders));
                    setPageTitle5(JSON.parse(data5.data[4][0].title)[0].chartTitle);
                    setChartData5(data5.data[3]);
                    setIsClient(true);
                    setError4("");
                } else {
                    setError5(data5?.response?.data || data5.message === "canceled" ? "" : data5.message);
                }
            } catch (error) {
                console.log(error);
            } finally {
                setIsLoading1(false);
                setIsLoading2(false);
                setIsLoading3(false);
                setIsLoading4(false);
                setIsLoading5(false);
            }
        };

        fetchData(true); // Initial load

        const interval = setInterval(() => {
            fetchData(); // Subsequent updates
        }, 900000); // 15 minute interval

        return () => { clearInterval(interval); abortController?.abort(); }; // Cleanup interval on component unmount

        // return () => abortController?.abort(); // Cleanup to abort ongoing fetch when the component unmounts
    }, [selectedRegion, selectedDistrict, selectedDepot]);

    const handleCancelFetch = () => {
        if (abortController) {
            abortController.abort(); // Abort the ongoing fetch request
            setIsLoading1(false); // Reset loading state
            setIsLoading2(false);
            setIsLoading3(false);
            setIsLoading4(false);
            setIsLoading5(false);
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
        debugger;
        if (
            (value.selectedDistrict && value.selectedDistrict !== selectedDistrict) ||
            (value.selectedRegion && value.selectedRegion !== selectedRegion) ||
            (value.selectedDepot && value.selectedDepot !== selectedDepot)
        ) {
            console.log("handleFilterChange filter values2: ", value);
            setSelectedRegion(value.selectedRegion);
            setSelectedDistrict(value.selectedDistrict);
            setSelectedDepot(value.selectedDepot);
        }
    };

    /*  const handleFilterChange = (value) => {
         if (
             (value.selectedDistrict && value.selectedDistrict !== selectedDistrict) ||
             (value.selectedRegion && value.selectedRegion !== selectedRegion) ||
             (value.selectedDepotId && value.selectedDepotId !== selectedDepotId)
         ) {
             console.log("handleFilterChange filter values2: ", value);
             setSelectedRegion(value.selectedRegion);
             setSelectedDistrict(value.selectedDistrict);
             setSelectedDepotId(value.selectedDepotId);  // Set depot ID when selected
         }
     }; */

    return (
        <div className='relative pb-8'>
            <Seo title={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box box-body flex-row justify-between box-title items-center px-4 py-3 gap-2 border-none drop-shadow-lg select-none'>
                {isLoading1 ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                <MultiColorButton
                    key="map-button"
                    id="map-button-key"
                    label="Go to Map"
                    buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/sales/map/sales-report-8/")}
                />
            </div>
            <FilterButtonRegionDistrictDepotSubmitIndex
                onFilterChange={handleFilterChange}
                loading={isLoading1 || isLoading2 || isLoading3 || isLoading4 || isLoading5}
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
                {selectedDistrict !== 0 && selectedDepot === 0 ?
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
                {selectedDepot !== 0 ? (
                    <div className="box col-span-2"
                        style={{
                            border: "none",
                            boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                        }}>
                        <div className='box-header flex justify-between'>
                            <h5 className='box-title'>{isLoading5 ? 'Loading...' : pageTitle5 ? pageTitle5 : "N/A"}</h5>
                            <MultiColorButton
                                key="district-toggle"
                                id="district-toggle-key"
                                label={toggleDays ? "Show Yesterday" : "Show Today"}
                                buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                                onClick={handleToggleDays}
                            />
                        </div>
                        {isLoading5 ? (
                            <div className="box-body"><Loader /></div>
                        ) : (toggleDays ? allData5.length > 0 : chartData5.length > 0) ? (
                            <>
                                <MuiDataGrid
                                    columns={columns5}
                                    rows={toggleDays ? allData5 : chartData5}
                                    pageTitle={pageTitle5}
                                    isRefreshed={handleRefresh}
                                />
                            </>
                        ) : error5 ? <ErrorMessageBox errorMessage={error5} />
                            : (
                                <div className="box-body">No data found</div>
                            )}
                    </div>
                ) : null}
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
