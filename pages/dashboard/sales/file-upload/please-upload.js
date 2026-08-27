import React, { useEffect, useState } from 'react';
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import { checkAndHandleSession } from "@/shared/auth/commonSessionAuth";
import Dropzone from "react-dropzone-uploader";
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import SalesFileTypeDropdown from '@/shared/layout-components/dropdown/salesFileTypeDropdown';
import SalesStatus from '@/shared/salesStatus/salesStatus';
import fetchdashboardInsertDailyDistrictWiseSalesData from '@/shared/fetch-apis/dashboardInsertDailyDistrictWiseSalesData';
import fetchdashboardInsertDailyFl2Fl3SalesData from '@/shared/fetch-apis/dashboardInsertDailyFl2Fl3SalesData';
import fetchdashboardInsertDailyRvShopSalesData from '@/shared/fetch-apis/dashboardInsertDailyRvShopSalesData';

const validationMap = {
    1: ["Depot_id", "DM_id", "SRM_id", "DATE", "FL2_FL3_IMFS_volume_sold", "FL2_FL3_IMFS_Sales_value", "FL2_FL3_Beer_volume_sold", "FL2_FL3_Beer_Sales_value", "FL2_FL3_Total_Sales_Values"],
    2: ["SRM_id", "DM_Office_id", "Date", "month", "year", "imfs_sold_volume_cases", "imfs_sales_value", "beer_sold_volume_cases", "beer_sales_value", "total_sales_value", "fy_year"],
    3: ["district_name", "shop_no", "date", "imfs_1000_ml_bottles", "imfs_750_ml_bottles", "imfs_375_ml_bottles", "imfs_180_ml_bottles", "beer_650_ml_bottles", "beer_325_plus_500_ml_bottles", "imfs_sales_value", "beer_sales_value", "imfs_sales_cases", "beer_sales_cases", "total_sales_value_imfs_beer"],
    // Add other fileType validation keys here
};

const apiMap = {
    1: fetchdashboardInsertDailyFl2Fl3SalesData,
    2: fetchdashboardInsertDailyDistrictWiseSalesData,
    3: fetchdashboardInsertDailyRvShopSalesData,
};

const SalesFileUploadPage = () => {
    const [fileType, setFileType] = useState(null);
    const [uploadedFiles, setUploadedFiles] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [rowCount, setRowCount] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(0);
    const [dropzoneKey, setDropzoneKey] = useState(Date.now());

    useEffect(() => {
        checkAndHandleSession();
    }, []);

    const handleChangeStatus = ({ meta, file }, status) => {
        console.log(status, meta, file);
        if (status === 'done') {
            setIsLoading(true);
            readFile(file);
            setUploadedFiles([file]);
        } else if (status === 'removed') {
            setUploadedFiles([]);
        }
    };

    const readFile = (file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const data = event.target.result;
            if (file.type === 'text/csv') parseCSV(data);
            if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') parseExcel(data);
        };
        reader.onerror = (error) => {
            console.error("Error reading file:", error);
            setIsLoading(false);
        };
        if (file.type === 'text/csv') reader.readAsText(file);
        if (file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') reader.readAsArrayBuffer(file);
    };

    const validateKeys = (data) => {
        if (fileType && validationMap[fileType]) {
            const keys = Object.keys(data[0]);
            const requiredKeys = validationMap[fileType];
            const isValid = requiredKeys.every(key => keys.includes(key));
            if (!isValid) {
                alert(`Validation Error: The uploaded file does not contain all the required Headers: ${requiredKeys.join(', ')}`);
                setUploadedFiles([]);
                setIsLoading(false);
                return false;
            }
        }
        return true;
    };

    const parseCSV = (data) => {
        Papa.parse(data, {
            header: true,
            complete: (results) => {
                if (validateKeys(results.data)) {
                    setUploadedFiles(results.data);
                } else {
                    removeFile();
                }
                setIsLoading(false);
            },
            error: (error) => {
                console.error("Error parsing CSV:", error);
                setIsLoading(false);
            }
        });
    };

    const parseExcel = (data) => {
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        if (validateKeys(jsonData)) {
            setUploadedFiles(jsonData);
        } else {
            removeFile();
        }
        setIsLoading(false);
    };

    const submitData = async (data) => {
        setLoading(true);
        let successfulUploadCount = 0; // Local variable to track successful uploads
        const requiredKeys = validationMap[fileType];
        const submitFunction = apiMap[fileType];

        console.log(" submitting data:", data);
        if (submitFunction) {
            for (const row of data) {
                const params = requiredKeys.map(key => row[key]);

                // Check if any params are null
                if (params.some(param => param === null || param === undefined)) {
                    console.error("Error: Some required parameters are null or undefined", params);
                    continue; // Skip this row and proceed with the next one
                }
                // console.log(" submitting params:", typeof ...params);
                try {
                    const response = await submitFunction(...params);
                    setRowCount(prevState => prevState + 1);
                    successfulUploadCount++; // Increment the count on successful upload
                    console.log("Data submitted successfully", response);
                } catch (error) {
                    console.error("Error submitting data", error);
                }
            }
        }
        setLoading(false);
        setRowCount(0);
        setIsSubmitted(prevState => prevState + 1);
    };

    const removeFile = () => {
        setUploadedFiles([]);
    };

    const getUploadParams = () => ({ url: 'https://httpbin.org/post' });

    const handleSubmit = () => {
        if (uploadedFiles.length > 0) {
            submitData(uploadedFiles);
            setUploadedFiles([]);
        }
    };

    const handleMenuSelect = (values) => {
        setFileType(values.fileType);
        console.log("handleMenuSelect", values.fileType);
        setUploadedFiles([]); // Clear uploaded files
        setDropzoneKey(Date.now()); // Reset Dropzone
    };

    return (
        <div>
            <Seo title={"Sales Data Upload"} />
            <PageHeader
                currentpage={"Daily Sales File Upload"}
                activepage="Sales Dashboard"
                mainpage={"Daily Sales File Upload"}
            />
            {/*  <div className='px-4'>
                <SalesStatus refresh={isSubmitted} />
            </div> */}
            <div className="box bg-white border-none drop-shadow-lg mx-4">
                <div className="box-header flex">
                    <SalesFileTypeDropdown
                        onMenuSelect={handleMenuSelect}
                        isRequired={true}
                    />
                </div>
                <div className="box-body dropzone-file-upload">
                    {!fileType && (
                        <div className="text-red-500 mb-4">
                            Please select a file type to enable the file upload.
                        </div>
                    )}
                    {isLoading ? (
                        <div className="text-center my-4">
                            <span>Loading...</span>
                        </div>
                    ) : null}

                    <Dropzone
                        key={dropzoneKey} // This forces Dropzone to reset when the key changes
                        getUploadParams={getUploadParams}
                        onChangeStatus={handleChangeStatus}
                        onSubmit={handleSubmit}
                        accept=".csv,.xlsx"
                        maxFiles={1}
                        disabled={!fileType}
                    />

                </div>
                {loading && (
                    <div className="fixed inset-0 flex items-center justify-center bg-gray-500 bg-opacity-75 z-50">
                        <div className="bg-white p-8 rounded-lg border-none drop-shadow-lg">
                            <span>{`Data Uploading... Please Wait (Rows Uploaded: ${rowCount})`}</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

SalesFileUploadPage.layout = "Contentlayout";
export default SalesFileUploadPage;
