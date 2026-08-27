// shared/mapComponents/growthChart.js
import React, { useEffect, useState, useRef } from 'react';
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import fetchdashboardReportArchive_9Data from '@/shared/fetch-apis/dashboardReportArchive_9Data';
import fetchdashboardReportArchive_11Data from '../fetch-apis/dashboardReportArchive_11Data';
import ChartComponent from '@/shared/commanCharts/jsCommonChartZoomComponent';
import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import { exportChartToPDF } from '@/component/exportToFile/exportChartToPdf';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';

const GrowthChartComponent = ({ shopNo, onClose }) => {

    const [allData, setAllData] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoadingData9, setIsLoadingData9] = useState(false);
    const [isLoadingData11, setIsLoadingData11] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [tableSwitcher, setTableSwitcher] = useState(0);
    const parentElementRef = useRef(null);

    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [chartData1, setChartData1] = useState({});
    const [pageTitle1, setPageTitle1] = useState("");
    const [chartType1, setChartType1] = useState("");

    const [allData2, setAllData2] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [chartData2, setChartData2] = useState({});
    const [pageTitle2, setPageTitle2] = useState("");
    const [chartType2, setChartType2] = useState("");
    const [chartSwitcher, setChartSwitcher] = useState(0);

    const isLoading = isLoadingData9 || isLoadingData11;

    useEffect(() => {
        const fetchData9 = async () => {
            setIsLoadingData9(true);
            try {
                const data = await fetchdashboardReportArchive_9Data(shopNo);
                
                setAllData(data.data[1]);
                setColumns(data.data[0][0].reportHeaders);
                setChartData(data);
                setPageTitle(data.data[4][0].title[0].chartTitle);
                setChartType(data.data[4][0].title[0].chartType);
                
                setAllData1(data.data[1]);
                setColumns1(data.data[0][0].reportHeaders);
                setChartData1(data);
                setPageTitle1(data.data[4][0].title[0].chartTitle);
                setChartType1(data.data[4][0].title[0].chartType);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoadingData9(false);
            }
        };
        fetchData9();
    }, [refreshKey, shopNo]);

    useEffect(() => {
        const fetchData11 = async () => {
            setIsLoadingData11(true);
            try {
                const data = await fetchdashboardReportArchive_11Data(shopNo);

                setAllData2(data.data[1]);
                setColumns2(data.data[0][0].reportHeaders);
                setChartData2(data);
                setPageTitle2(data.data[4][0].title[0].chartTitle);
                setChartType2(data.data[4][0].title[0].chartType);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoadingData11(false);
            }
        };
        fetchData11();
    }, [refreshKey, shopNo]);

    const handleRefresh = async (values) => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleTableSwitcher = async (values) => {
        setTableSwitcher(prevKey => prevKey === 1 ? 0 : 1);
    };

    const handleChartSwitcher = async (values) => {
        if(chartSwitcher === 0){
            setAllData(allData2);
            setColumns(columns2);
            setChartData(chartData2);
            setPageTitle(pageTitle2);
            setChartType(chartType2);
        }else {
            setAllData(allData1);
            setColumns(columns1);
            setChartData(chartData1);
            setPageTitle(pageTitle1);
            setChartType(chartType1);
        }
        setChartSwitcher(prevKey => prevKey === 1 ? 0 : 1);
    };

    return (
        <div className="fixed w-full h-full inset-0 flex items-center justify-center z-50">
            <div className="relative p-4 w-full h-full inset-0 flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-10 overflow-auto">
                <div className='h-3/4 w-4/5'>
                <div
                    className={`box relative ${isLoading ? 'cursor-wait' : 'cursor-auto'}`}
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className="flex absolute top-0 left-0 transform -translate-y-full">
                        <div
                            id="parentElementImageExport"
                            className={`mr-2 p-2 ${tableSwitcher === 0 && !isLoading && chartData?.data && chartData?.data[3].length ? 'bg-white text-gray-500 active:scale-90 duration-200' : 'bg-gray-400 text-gray-500'} font-bold rounded-t-md w-auto mb-0 select-none`}
                            onClick={tableSwitcher === 0 && !isLoading && chartData?.data && chartData?.data[3].length ? () => handleDivToImage(pageTitle, parentElementRef) : null}
                        >
                            Export Image
                        </div>
                        {/* <div
                        id="PDFExport"
                        className={`p-2 ${!isLoading && chartData?.data && chartData?.data[3].length ? 'bg-white text-gray-500 active:scale-90 duration-200' : 'bg-gray-400 text-gray-500'} font-bold rounded-t-md w-auto mb-0 select-none`}
                        onClick={!isLoading && chartData?.data && chartData?.data[3].length ? () => exportChartToPDF(chartData?.data[3], pageTitle) : null}
                        >
                            Export PDF
                        </div> */}
                        <div
                            id="tableSwitcherButton"
                            className={`mr-2 p-2 ${!isLoading && chartData?.data && chartData?.data[3].length ? 'bg-white text-gray-500 active:scale-90 duration-200' : 'bg-gray-400 text-gray-500'} font-bold rounded-t-md w-auto mb-0 select-none`}
                            onClick={!isLoading && chartData?.data && chartData?.data[3].length ? () => handleTableSwitcher() : null}
                        >
                            {tableSwitcher === 0 ? `Table View` : `Chart View`}
                        </div>
                        <div
                            id="neighbourShopsButton"
                            className={`p-2 ${!isLoading && chartData?.data && chartData?.data[3].length ? 'bg-white text-gray-500 active:scale-90 duration-200' : 'bg-gray-400 text-gray-500'} font-bold rounded-t-md w-auto mb-0 select-none`}
                            onClick={!isLoading && chartData?.data && chartData?.data[3].length ? () => handleChartSwitcher() : null}
                        >
                            {chartSwitcher === 0 ? `Neighbor Shops Chart` : `Average Sales Chart`}
                        </div>
                    </div>
                    <div ref={parentElementRef}>
                        <div
                            className="box-header bg-blue-500 flex items-center justify-between"
                        >
                            <h5 className="box-title text-gray-50 dark:text-white dark:hover:text-white select-none">
                                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                            </h5>
                            <button onClick={onClose} className="bg-red ml-4 text-gray-50 dark:text-white">╳</button>
                        </div>
                        {tableSwitcher === 0 ?
                            (<div className={`box-body`}>
                                {/* ${styles.zoomSpecific} */}
                                {isLoading ? <Loader /> : chartData?.data && chartData?.data[3].length ? (<ChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} />) : "No data found"}
                            </div>) :
                            isLoading ? (
                                <div className="box-body"><Loader /></div>
                            ) : allData.length > 0 ? (
                                <MuiDataGrid
                                    columns={columns}
                                    rows={allData}
                                    pageTitle={pageTitle}
                                    isRefreshed={handleRefresh}
                                    onSearch={chartData?.data && chartData?.data[3]}
                                />
                            ) : (
                                <div className="box-body">No data found</div>
                            )
                        }
                    </div>
                </div>
                </div>
            </div>
        </div>
    );
};

export default GrowthChartComponent;
