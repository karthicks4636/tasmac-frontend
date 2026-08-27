// pages/reports/[id].js
import React, { useEffect, useState } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import SearchData from "@/component/searchFunction";
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import { exportToExcel } from "@/component/exportToFile/exportToExcel";
import { exportToPDF } from "@/component/exportToFile/exportToPdf";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ChartNavbar from '@/shared/data/navbar/chartNavbar';
import fetchGridData from '@/shared/data/chartData/fetchGridData';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import { useRouter } from 'next/router';
import ChartComponent from "@/shared/testing/commonChartZoomComponent";
import CombinedChartComponent from '@/shared/testing/testCombinedChart';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";

const ReportPage = () => {
    const router = useRouter();
    const reportId = router.query.id;

    const [isClient, setIsClient] = useState(false);
    const [allData, setAllData] = useState([]);
    const [chartData, setChartData] = useState({});
    const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [columns, setColumns] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            setIsLoading(true);
            setAllData([]);
            setColumns([]);
            setChartData(null);
            setPageTitle("");
            setChartType("");
            try {
                // const data = await fetchGridData("Dashboard_cpe_reportNo" + reportId, "bar");
                const data = await fetchGridData("dashboard-report", reportId[0], 1);
                // const data = await fetchGridData(`Dashboard_cpe_reportNo${chart.reportNo}`, chart.chartType, roleId);
                setAllData(data.data[1]);
                setColumns(JSON.parse(data.data[0][0].reportHeaders));
                setChartData(data);
                setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setChartType(JSON.parse(data.data[4][0].title)[0].chartType);
                console.log("chartdata", data.chartData);
                setIsClient(true);
            }
            catch (error) {
                console.log(error);
            }
            finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [reportId]);

    const handlePageChange = async (values) => { setCurrentPage(values.currentPage); };
    const handleSearchChange = (event) => { setSearchQuery(event.target.value); };
    const filteredData = SearchData(allData, searchQuery);
    const handleFilterChange = async (values) => { console.log(values); };

    return (
        <div>
            <Seo title={pageTitle ? pageTitle : "N/A"} />
           <PageHeader
                currentpage=  {pageTitle ? pageTitle : "N/A"}
                activepage="CPE Module"
                mainpage=  {pageTitle ? pageTitle : "N/A"}
            />
            {/* <ChartNavbar onFilterChange={handleFilterChange} /> */}
            <div
                className={`box ${styles.zoomSpecific}`}
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div
                    className="box-header"
                    style={{ display: "flex", justifyContent: "space-between" }}
                >
                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                        {pageTitle ? pageTitle : "N/A"}
                    </h5>
                </div>
                <div className="box-body">
                    {/* isClient && */}
                    {isLoading ? <Loader /> : chartData ? (<CombinedChartComponent key={JSON.stringify(chartData)} chartType={chartType} chartData={chartData} endpoint={reportId==9 ? "enarsCombinedChart1" : "testCombinedChart"} level={reportId==9 ? 2 : 3}/>) : "No data found"}
                </div>
            </div>
            <div className="box"
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}>
                <div className="box-body">
                    <div className="grid grid-cols-5 sm:grid-cols-6 p-0 lg:grid-cols-7 items-center justify-center gap-4">
                        {!filteredData.length > 0 ? <MultiColorButton disabled={true} label="Export to PDF" buttonColor="bg-blue-600 hover:bg-blue-500" /> : <MultiColorButton id="pdfSubmit" label="Export to PDF" buttonColor="bg-blue-600 hover:bg-blue-500 " onClick={() => exportToPDF(columns, filteredData, pageTitle || "Pdf report")} />}
                        {!filteredData.length > 0 ? <MultiColorButton disabled={true} label="Export to XLS" buttonColor="bg-blue-600 hover:bg-blue-500" /> : <MultiColorButton id="excelSubmit" label="Export to XLS" buttonColor="bg-blue-600 hover:bg-blue-500" onClick={() => exportToExcel(columns, filteredData, pageTitle)} />}
                        <ToastContainer position="top-center" autoClose={3000} />
                        <KeywordSearchBox
                            type="text"
                            id="keywordsearch"
                            name="keywordsearch"
                            className='col-start-6 col-span-2 h-1/3'
                            placeholder="Keyword Search"
                            value={searchQuery}
                            onChange={handleSearchChange}
                        />
                    </div>
                    <div className="table-bordered whitespace-nowrap rounded-sm overflow-auto ">
                        <DataGrid
                            rows={filteredData && filteredData.map((row, index) => ({ id: index, ...row }))} // Add unique id to each row
                            columns={columns && columns.map((col) => ({
                                field: col.field,
                                headerName: col.title,
                                headerClassName: 'super-app-theme--header',
                                flex: 1,
                                filterable: true,
                            }))}
                            showColumnVerticalBorder
                            initialState={{
                                pagination: {
                                  paginationModel: { pageSize: 10, page: 0 },
                                },
                                density:"compact"
                              }}
                            pageSizeOptions={[5, 10, 20, 50, 100]}
                            paginationMode="client"
                            autoHeight
                            slots={{
                                toolbar: GridToolbar,
                            }}
                            slotProps={{
                                toolbar: {
                                    printOptions: { disableToolbarButton: true },
                                    csvOptions: { disableToolbarButton: true },
                                }
                            }}
                            sx={{
                                boxShadow: 2,
                                border: 0,
                                '& .super-app-theme--header': {
                                    backgroundColor: 'rgba(4, 21 ,243, 0.21)',
                                    //color: 'rgba(255, 255, 255, 1)',
                                    fontStyle: 'bold',
                                },
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
