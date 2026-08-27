// pages/tnt-apk/apk-download.js
import React, { useEffect, useState, useRef } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import styles from "@/styles/zoom.module.css";

const ReportPage = () => {

    return (
        <div>
            <Seo title={"Downloads"} />
            <PageHeader
                currentpage={"TNT-APK"}
                activepage="Downloads"
                mainpage={"TNT-APK"}
            />
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-3 p-4'>
                <div
                    className={`box`}
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className="box-header flex items-center justify-between w-full">
                        <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                            RV App APK
                        </h5>
                    </div>
                    <div className={`box-body ${styles.zoomSpecific}`}>
                        <img
                            src={process.env.RV_IMAGE}
                            alt="Download Icon"
                        />
                    </div>
                </div>
                <div
                    className={`box`}
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className="box-header flex items-center justify-between w-full">
                        <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                            Depot App APK
                        </h5>
                    </div>
                    <div className={`box-body ${styles.zoomSpecific}`}>
                        <img
                            src={process.env.DEPOT_IMAGE}
                            alt="Download Icon"
                        />
                    </div>
                </div>
                <div
                    className={`box`}
                    style={{
                        border: "none",
                        boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                    }}>
                    <div className="box-header flex items-center justify-between w-full">
                        <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white" style={{ fontSize: "18px", userSelect: "none" }}>
                            Supplier App APK
                        </h5>
                    </div>
                    <div className={`box-body ${styles.zoomSpecific}`}>
                        <img
                            src={process.env.SUPPLIER_IMAGE}
                            alt="Download Icon"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
};
ReportPage.layout = "Contentlayout";
export default ReportPage;
