//pages/dashboard/stock/depot-stock-verification/report-268.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import MultiColorButton from "@/component/multicolorButton";
import styles from "@/styles/zoom.module.css";
import Loader from "@/shared/layout-components/loader/loader";
import 'react-toastify/dist/ReactToastify.css';
import { useRouter } from 'next/router';
import MuiDataGrid from '@/component/muiDataGrid/muiDataGrid';
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

const ReportPage = () => {
    const parentElementRef = useRef(null);
    const [isClient, setIsClient] = useState(false);
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [chartData, setChartData] = useState({});
    // const [searchQuery, setSearchQuery] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [chartType, setChartType] = useState("");
    const [tempData, setTempData] = useState({});
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [filterReset, setFilterReset] = useState(0); // Use a counter reseting static dropdown filter
    const [error, setError] = useState(null); // State to manage the error message
    const [firstEffectSuccess, setFirstEffectSuccess] = useState(false);
    const [title, setTitle] = useState("");
    const [title2, setTitle2] = useState("");
    const router = useRouter();
    const { verificationId, shopNo } = router.query; // Retrieve the passed state from URL parameters

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const selectedParam =
                {
                    //p_reportId: Number(reportId[0]),
                    p_verficationId: Number(verificationId),
                    p_shopNo: Number(shopNo)

                };

                console.log("param log before API call:", selectedParam);

                const data = await fetchDynamicData(118, selectedParam);
                console.log("chartdata:", data);

                if (data.data) {
                    setAllData1(data.data[1]);
                    setColumns1(JSON.parse(data.data[0][0].reportHeaders));
                    setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                    /*  setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                     const chartTitle2 = JSON.parse(data.data[4][0].title)[0].chartTitle2;
                     if (chartTitle2) {
                         setTitle2(chartTitle2);
                     } */
                    setChartData(data.data[3]);
                    setIsClient(true);
                    setError("");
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
            finally {
                setIsLoading(false);
            }
        };
        if (verificationId && shopNo) {
            fetchData();
        }
    }, [refreshKey, verificationId, shopNo]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    return (
        <div className='relative'>
            {/* {error && <ErrorModal message={error} />} */}
            <Seo title={isLoading ? 'Loading...' : `${pageTitle || "N/A"} - ${title || "N/A"}`} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : `${pageTitle || "N/A"} - ${title || "N/A"}`}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : `${pageTitle || "N/A"} - ${title || "N/A"}`}
            />
            <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                <MultiColorButton
                    key="Back-button"
                    id="Back-button-key"
                    label="Back To Page"
                    buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                    onClick={() => router.push("/dashboard/stock/rv-stock-verification/265/")}
                />
            </div>

            {/*   <div className='box box-body flex-row justify-between box-title border-none drop-shadow-lg select-none'>
                <div className='flex gap-2 items-center'>
                    {isLoading ? 'Loading...' : (
                        <>
                            <div>{pageTitle || "N/A"}</div>
                              <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                {title2 || "N/A"}
                            </div> 
                        </>
                    )}
                </div>
            </div> */}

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
                        // pageTitle={`${pageTitle} ${title2}`} // Using template literals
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
