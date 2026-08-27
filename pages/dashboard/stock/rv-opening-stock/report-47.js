// pages\dashboard\stock\rv-stock-verification\report-47.js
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
import ReplyIcon from '@mui/icons-material/Reply';
import IosShareIcon from '@mui/icons-material/IosShare';
import Snackbar from '@mui/material/Snackbar';
import Alert from '@mui/material/Alert';

const ReportPage = () => {
    const [allData1, setAllData1] = useState([]);
    const [columns1, setColumns1] = useState([]);
    const [columns2, setColumns2] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoading2, setIsLoading2] = useState(false);
    const [pageTitle, setPageTitle] = useState("");
    const [refreshKey, setRefreshKey] = useState(0); // Use a counter for refresh
    const [error, setError] = useState(null); // State to manage the error message
    const [error2, setError2] = useState(null); // State to manage the error message
    const [snackbarOpen, setSnackbarOpen] = useState(false);
    const [snackbarMessage, setSnackbarMessage] = useState('');
    const [snackbarState, setSnackbarState] = useState('');
    const router = useRouter();
    const { verificationId, shopNo } = router.query; // Retrieve the passed state from URL parameters

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            setError(null);

            try {
                const selectedParam = {
                    p_verificationId: Number(verificationId),
                };
                console.log("param log before API call:", selectedParam);

                const data = await fetchDynamicData(167, selectedParam);
                console.log("chartdata:", data);

                if (data.data) {

                    const holograms = data.data[1].map((rows) => rows.hologramNo);
                    const cases = data.data[1].map((rows) => rows.caseNo);

                    const selectedParam = {
                        p_hologramNos: JSON.stringify(holograms).replace(/"/g, "").replace("[", "").replace("]", ""),
                        p_caseNos: JSON.stringify(cases).replace(/"/g, "").replace("[", "").replace("]", ""),
                        p_shopId: Number(shopNo)
                    };

                    console.log("param log before API call:", selectedParam);

                    const data2 = await fetchDynamicData(165, selectedParam);
                    console.log("fetched data for API 165:", data2);

                    if (data2.data) {
                        setAllData1(data2.data[1]);
                        setColumns1(JSON.parse(data2.data[0][0].reportHeaders));
                        setColumns2(JSON.parse(data2.data[2][0].chartHeaders));
                        setPageTitle(JSON.parse(data2.data[4][0].title)[0].chartTitle);
                        setError("");
                    } else if (data2.response && data2.status === false) {
                        console.error("Application error:", data2?.response?.data);
                        setError(data2?.response?.data);
                    } else if (data2?.message && data2.status === false) {
                        console.error("Server error:", data2.message);
                        setError(data2.message);
                    }
                } else if (data.response && data.status === false) {
                    console.error("Application error:", data?.response?.data);
                    setError(data?.response?.data);
                } else if (data?.message && data.status === false) {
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
        if (verificationId !== undefined && verificationId !== null) {
            fetchData();
        }
    }, [refreshKey, verificationId]);

    const handleRefresh = async (values) => {
        // Increment the refreshKey to trigger the useEffect
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const testFunction = () => {
        console.log("Test function called");

        const filteredData = allData1.map(item => {
            return Object.fromEntries(
                columns2.map(col => [col.field, item[col.field]]).filter(([key, value]) => value !== undefined)
            );
        });
        console.log("filteredData:", filteredData);
        console.log("allData1:", allData1);
    };

    const insertStockOpeningData = async () => {
        setIsLoading2(true);
        setError2(null);

        const filteredData = allData1.map(item => {
            return Object.fromEntries(
                columns2.map(col => [col.field, item[col.field]]).filter(([key, value]) => value !== undefined)
            );
        });

        try {
            const selectedParam = {
                p_jsonData: JSON.stringify(filteredData),
                p_verificationId: verificationId
            };
            console.log("param log before API call:", selectedParam);

            const data = await fetchDynamicData(166, selectedParam);
            console.log("chartdata:", data);

            if (data.data) {
                setSnackbarState("success");
                setSnackbarOpen(true);
                setSnackbarMessage(data.data[0].message.toString());
                setError("");
            } else if (data.response) {
                console.error("Application error:", data?.response?.data);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(data?.response?.data.message.toString());
            } else if (data?.message && data.status === false) {
                console.error("Server error:", data.message);
                setSnackbarState("error");
                setSnackbarOpen(true);
                setSnackbarMessage(JSON.stringify(data?.message));
            }
        }
        catch (error) {
            console.error("Error Updating data using API:", error);
        }
        finally {
            setIsLoading2(false);
        }
    };

    return (
        <div className='relative pb-8'>
            <Snackbar
                open={snackbarOpen}
                autoHideDuration={4000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbarState} variant="filled" sx={{ width: '100%' }}>
                    {snackbarMessage}
                </Alert>
            </Snackbar>
            <Seo title={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"} />
            <PageHeader
                currentpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                activepage="Dashboard"
                mainpage={isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
            />
            <div className='box border-none drop-shadow-lg select-none'>
                <div className='box-header flex justify-between text-base font-bold items-center px-4 py-3 gap-2 select-none'>
                    <div className='flex gap-2 items-center'>
                        {isLoading ? 'Loading...' : pageTitle ? pageTitle : "N/A"}
                        {!isLoading && shopNo ?
                            (<div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                Shop: {shopNo}
                            </div>)
                            : ""}
                        {!isLoading && verificationId ?
                            (<div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                Verification ID: {verificationId}
                            </div>)
                            : ""}
                    </div>
                    <MultiColorButton
                        key="Back-button"
                        id="Back-button-key"
                        label="Back To Main Report"
                        buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                        onClick={() => router.push("/dashboard/stock/rv-opening-stock/report-48-opening-stock/")}
                        icon={<ReplyIcon />}
                    />
                </div>
                {!isLoading && allData1.length > 0 ?
                    (
                        <div className='box-body flex justify-between text-base font-bold items-center px-4 py-3 gap-2 select-none'>
                            <div className='flex gap-2 items-center'>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    Holograms: {new Set(allData1?.filter(param => param.matchedHologramNo !== null).map(param => param.matchedHologramNo)).size}
                                </div>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    Cases: {new Set(allData1?.filter(param => param.matchedCaseNo !== null).map(param => param.matchedCaseNo)).size}
                                </div>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    Loose Cases: {
                                        (() => {
                                            // Create a Map to group matchedCaseNo with their matchedHologramNos
                                            const caseMap = new Map();

                                            allData1?.forEach(item => {
                                                if (item.matchedCaseNo) {
                                                    // If this caseNo is not yet added, initialize it with an empty Set
                                                    if (!caseMap.has(item.matchedCaseNo)) {
                                                        caseMap.set(item.matchedCaseNo, new Set());
                                                    }
                                                    // Add the matchedHologramNo to the Set (ensures uniqueness)
                                                    caseMap.get(item.matchedCaseNo).add(item.matchedHologramNo);
                                                }
                                            });

                                            // Counter to keep track of how many cases are "loose"
                                            let looseCount = 0;

                                            console.log("caseMap:", caseMap);
                                            // Go through each case in the Map
                                            caseMap.forEach((holograms, caseNo) => {
                                                // Find one sample item from allData1 that has the same matchedCaseNo
                                                // (Assumes all items with same matchedCaseNo have same packSize)
                                                const sampleItem = allData1.find(x => x.matchedCaseNo === caseNo);

                                                // Get the packSize for this case; default to 0 if not found
                                                const packSize = sampleItem?.packSize || 0;

                                                // If the number of unique matchedHologramNos is less than packSize,
                                                // it's considered a loose case
                                                if (holograms.size < packSize) {
                                                    looseCount++;
                                                }
                                            });

                                            // Return the final count of loose cases
                                            return looseCount;
                                        })()
                                    }
                                </div>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    Total Amount: {allData1?.reduce((total, param) => total + (Number(param.mrpPerBottle) || 0), 0)}
                                </div>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    TNT Count: {allData1?.filter(param => Number(param.isMatching) === 1).map(param => param.isMatching).length}
                                </div>
                                <div className='p-2 border-2 rounded-md bg-gray-50 hover:bg-gray-100'>
                                    Non-TNT Count: {allData1?.filter(param => Number(param.isMatching) === 0).map(param => param.isMatching).length}
                                </div>
                            </div>
                            <MultiColorButton
                                key="next-button"
                                id="next-button-key"
                                label="Add to Opening Stock"
                                buttonColor="bg-blue-500 hover:bg-blue-400 active:scale-90 w-auto min-w-28 m-0"
                                onClick={() => insertStockOpeningData()}
                                loading={isLoading2}
                                icon={<IosShareIcon />}
                            />
                        </div>
                    )
                    : ""}
            </div>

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
