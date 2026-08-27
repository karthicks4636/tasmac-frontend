import Link from "next/link";
import React, { useEffect, useState } from 'react';
import Loader from "@/shared/layout-components/loader/loader2";
import fetchdashboardGetFileUploadDailyStatusData from "../fetch-apis/dashboardGetFileUploadDailyStatusData";

const StatusCard = ({ title, isUploaded }) => (
    <div className="flex bg-white min-w-40 min-h-20 max-h-30 drop-shadow-lg z-0 items-center justify-center">
        <div
            className={`relative mx-0 flex-center scale-95 box text-gray-100 text-base font-bold overflow-hidden ${isUploaded === undefined ? 'bg-gradient-to-b from-gray-700 to-gray-300' : isUploaded === 0 ? 'bg-gradient-to-b from-red-700 to-orange-300' : 'bg-gradient-to-b from-green-700 to-emerald-300'} transition-all w-full h-full duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-95 z-10`}
            style={{
                border: "none",
                boxShadow: "6px 6px 12px #c5c5c5",
                userSelect: "none",
            }}
        >
            <Link href={` `}>
                <div className="box-body">
                    <div className="mt-6 mb-2 text-center">
                        <h1 className="text-base sm:text-sm md:text-md lg:text-lg xl:text-xl 2xl:text-2xl">
                            {title}
                        </h1>
                    </div>
                    <div className="flex justify-around">
                        <div className="flex-1 px-4">
                            <div className="my-auto text-center text-base sm:text-sm md:text-md lg:text-lg xl:text-xl 2xl:text-2xl">
                                {isUploaded === undefined ? "N/A" : isUploaded === 0 ? "Pending" : "Uploaded"}
                            </div>
                        </div>
                    </div>
                </div>
            </Link>
        </div>
    </div>
);

const SalesStatus = (refresh) => {
    const [isLoading, setIsLoading] = useState(false);
    const [menList, setMenuList] = useState({});
    const [refreshKey, setRefreshKey] = useState(refresh);

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const menu = await fetchdashboardGetFileUploadDailyStatusData();
                // alert(JSON.stringify(menu));
                setMenuList(menu);
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [refreshKey]);

    if (isLoading) {
        return (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-3 min-h-20 max-h-30">
                <div className="flex bg-white min-w-40 min-h-20 max-h-30 drop-shadow-lg z-0 items-center justify-center">
                    <div
                        className={`relative mx-0 flex-center scale-95 box text-gray-100 text-base font-bold overflow-hidden bg-gradient-to-b from-gray-700 to-gray-300 transition-all w-full h-full duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-95 z-10`}
                        style={{
                            border: "none",
                            boxShadow: "6px 6px 12px #c5c5c5",
                            userSelect: "none",
                        }}
                    >
                        <div className="box-body">
                            <Loader />
                        </div>
                    </div>
                </div>
                <div className="flex bg-white min-w-40 min-h-20 max-h-30 drop-shadow-lg z-0 items-center justify-center">
                    <div
                        className={`relative mx-0 flex-center scale-95 box text-gray-100 text-base font-bold overflow-hidden bg-gradient-to-b from-gray-700 to-gray-300 transition-all w-full h-full duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-95 z-10`}
                        style={{
                            border: "none",
                            boxShadow: "6px 6px 12px #c5c5c5",
                            userSelect: "none",
                        }}
                    >
                        <div className="box-body">
                            <Loader />
                        </div>
                    </div>
                </div>
                <div className="flex bg-white min-w-40 min-h-20 max-h-30 drop-shadow-lg z-0 items-center justify-center">
                    <div
                        className={`relative mx-0 flex-center scale-95 box text-gray-100 text-base font-bold overflow-hidden bg-gradient-to-b from-gray-700 to-gray-300 transition-all w-full h-full duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-95 z-10`}
                        style={{
                            border: "none",
                            boxShadow: "6px 6px 12px #c5c5c5",
                            userSelect: "none",
                        }}
                    >
                        <div className="box-body">
                            <Loader />
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-3 min-h-20 max-h-30">
            <StatusCard title="District File Upload Status:" isUploaded={menList?.isDistrictFileUploaded} />
            <StatusCard title="FL2/FL3 File Upload Status:" isUploaded={menList?.isFl2Fl3FileUploaded} />
            <StatusCard title="RV Shop File Upload Status:" isUploaded={menList?.isRvShopFileUploaded} />
        </div>
    );
};

export default SalesStatus;
