// pages\dashboard\tracking\case-tracking.js    
import React, { useState, useRef } from "react";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
import Seo from "@/shared/layout-components/seo/seo";
import Loader from "@/shared/layout-components/loader/loader";
import ErrorModal from "@/component/modals/errorModal";
import fetchDynamicData from "@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData";
import ErrorMessageBox from '@/component/error-handling/errorMessageBox';
import { getErrorMessage } from "@/component/error-handling/error-handler";
import MultiColorButton from "@/component/multicolorButton";
//import { handleDivToImage } from '@/component/exportToImage/exportToImage';
import CameraIcon from '@mui/icons-material/Camera';
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
// transactionType icons
import InventoryOutlinedIcon from '@mui/icons-material/InventoryOutlined';
import FactoryOutlinedIcon from '@mui/icons-material/FactoryOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import MoveToInboxOutlinedIcon from '@mui/icons-material/MoveToInboxOutlined';
import PowerSettingsNewOutlinedIcon from '@mui/icons-material/PowerSettingsNewOutlined';
import ToggleSwitch from "@/component/toggleSwitchComponent/toggleSwitchComponent";

const ReportPage = () => {
    const [allData, setAllData] = useState([]);
    const [columns, setColumns] = useState([]);
    const [formattedData, setFormattedData] = useState([]);
    const [pageTitle, setPageTitle] = useState("");
    const [uid, setUid] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);
    const [caseHologram, setCaseHologram] = useState(1);
    const parentElementRef = useRef(null);

    const handleUidChange = (e) => setUid(e.target.value);

    const handleToggleCaseHologram = (e) => {
        console.log('toggle case hologram', caseHologram);
        setCaseHologram(prevState => prevState === 1 ? 0 : 1);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!uid.trim()) {
            setError("Please enter a valid UID.");
            return;
        }
        setIsLoading(true);
        setAllData([]);
        debugger;
        try {
            const params = {
                p_scanNumber: uid,
                p_isCaseScan: caseHologram
            };
            const data = await fetchDynamicData(116, params);
            console.log("chartdata:", data);
            if (data.data[1].length === 0) {
                console.error("Record Not Found");
                setError("Record Not Found");
            } else if (data.data) {
                setColumns(JSON.parse(data.data[0][0].reportHeaders));
                setPageTitle(JSON.parse(data.data[4][0].title)[0].chartTitle);
                setAllData(data.data[1]);

                const stepsData = transformData(JSON.parse(data.data[0][0].reportHeaders), data.data[1][0]);
                setFormattedData(stepsData);
                //setError("");
            } else if (data.response && data.status === false) {
                console.error("Application error:", data?.response?.data);
                setError(data?.response?.data);
            } else if (data.data[1].length === 0) {
                console.error("No Data Found");
                setError("No Data Found");
            } else {
                console.error("Server error:", data.message);
                setError(data.message);
            }
        } catch (error) {
            setError("Error connecting to the server. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    };

    const commonColumns = columns.filter(col => col.common);
    const nonCommonColumns = columns.filter(col => !col.common);
    // const icons = [
    //     LocalShipping,
    //     AssignmentTurnedIn,
    //     Verified,
    //     CheckCircleOutline,
    //     AccessTime,
    //     DoneAll,
    //     TrackChanges,
    //     AssignmentInd
    // ];
    const icons = [
        InventoryOutlinedIcon,
        FactoryOutlinedIcon,
        SettingsOutlinedIcon,
        FolderOutlinedIcon,
        CheckCircleOutlineIcon,
        LocalShippingOutlinedIcon,
        MoveToInboxOutlinedIcon,
        PowerSettingsNewOutlinedIcon
    ];
    const colors = [
        "#6FCF97", // Green
        "#56CCF2", // Light Blue
        "#2F80ED", // Blue
        "#9B51E0", // Purple
        "#F2994A", // Orange
        "#EB5757", // Red
        "#27AE60", // Dark Green
        "#F2C94C"  // Yellow
    ];

    const transformData = (columns, data) => {
        const stepColumns = columns.filter((col) => col.step !== null);

        // Sort the columns by step
        stepColumns.sort((a, b) => Number(a.step) - Number(b.step));
        console.log("stepColumns", stepColumns);
        console.log("stepColumns data", data);

        // Map columns to formatted rows
        const rows = stepColumns.map((col, index) => {
            let status = "-"; // Default status
            console.log("data[col.field]", data[col.field]);
            if (col.field === "saleStatus") {
                status = data[col.field] === 0 ? "Sale Pending" : "Sale Completed";
            } else if (col.title.includes("Date") || col.title.includes("Time")) {
                // Handle "Date" or "Time" logic
                let baseTitle = col.title;

                // If "Indent" is also in the title, replace "Date" or "Time" with "Generated"
                if (col.title.toLowerCase().includes("indent") || col.title.toLowerCase().includes("invoice")) {
                    baseTitle = baseTitle.replace(/Date|Time/g, 'Generated');
                } else {
                    baseTitle = baseTitle.replace(/Date|Time/g, 'Completed');
                }

                // Set the status based on the field data
                if (data[col.field]) {
                    status = `${baseTitle}`;
                } else {
                    status = baseTitle.replace(/Completed|Generated/g, 'Pending');
                }
            } else if (data[col.field] !== null) {
                status = col.title;
            }

            const dateTime = data[col.field];
            // ? data[col.field]
            // : "TBD";

            return {
                step: index + 1,
                event: col.title,
                dateTime: dateTime,
                status: status,
            };
        });

        return rows;
    };

    return (
        // <div className="relative p-6 bg-gradient-to-br from-gray-100 to-gray-200 min-h-screen">
        <div className="relative py-6 px-0 sm:px-6 min-h-screen">
            {/* {error && <ErrorModal message={error} />} */}
            <Seo title={pageTitle || "Case and Hologram Tracking"} />
            <PageHeader
                currentpage={pageTitle || "Case and Hologram Tracking"}
                activepage="Dashboard"
                mainpage={pageTitle || "Case and Hologram Tracking"}
                className="border-b-4 border-gray-200"
            />

            {/* Input Section */}
            <div className="flex justify-center mb-8">
                <form onSubmit={handleSubmit} className="flex flex-wrap justify-center items-center space-x-4 gap-y-4 rounded-md bg-white p-4 drop-shadow-xl rounded-lg">
                    <ToggleSwitch onToggle={handleToggleCaseHologram} labelOff="Hologram" labelOn="Case" />
                    <TextField
                        label={`Search ${caseHologram === 0 ? "Hologram" : "Case"}`}
                        variant="outlined"
                        value={uid}
                        onChange={handleUidChange}
                        className="w-72"
                        InputLabelProps={{ size: 'small' }}
                    />
                    <MultiColorButton
                        disabled={!isLoading && uid.trim() ? false : true}
                        loading={isLoading}
                        id="Submit-button"
                        type="submit"
                        label="Submit"
                        buttonColor="bg--blue-600 rounded-full text-white"
                    />
                    {/*  <MultiColorButton
                        disabled={allData.length > 0 ? false : true}
                        id="exportImage"
                        label="Export Image"
                        buttonColor="bg-blue-600 hover:bg-blue-500 rounded-md min-w-32 w-auto min-h-9"
                        onClick={async () => await handleDivToImage(`Shipment-Traceability-Report-${uid}`, parentElementRef)}
                        icon={<CameraIcon />}
                     /> */}
                </form>
            </div>

            {isLoading ? (
                <Loader />
            ) : error ? <ErrorMessageBox errorMessage={error} />
                : (allData.length > 0 ? (
                    <Box ref={parentElementRef} className="bg-white rounded-md p-6 mx-0 sm:mx-auto drop-shadow-lg select-none">
                        <Typography variant="h5" className="font-bold text-center text-blue-700 mb-6">
                            {pageTitle}
                        </Typography>

                        <Card className="overflow-hidden rounded-lg shadow">
                            <table className="min-w-full table-auto border-collapse">
                                <thead>
                                    <tr className="bg-blue-500 text-white">
                                        <th className="px-4 py-2 border-b text-left">Sr. No.</th>
                                        <th className="px-4 py-2 border-b text-left">Event</th>
                                        <th className="px-4 py-2 border-b text-left">Date/Time</th>
                                        <th className="px-4 py-2 border-b text-left">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {formattedData.length > 0 ? (
                                        formattedData.map((row, index) => (
                                            <tr
                                                key={index}
                                                className={`${index % 2 === 0 ? "bg-gray-100" : "bg-white"} hover:bg-gray-200`}
                                            >
                                                <td className="px-4 py-2 border-b">{row.step}</td>
                                                <td className="px-4 py-2 border-b">{row.event}</td>
                                                <td className="px-4 py-2 border-b">{row.dateTime || "-"}</td>
                                                <td
                                                    className={`px-4 py-2 border-b font-medium ${row.status.toLowerCase().includes("pending")
                                                        ? "text-red-600"
                                                        : row.status.toLowerCase().includes("completed") || row.status.toLowerCase().includes("generated")
                                                            ? "text-green-500"
                                                            : "text-orange-600"
                                                        }`}
                                                >
                                                    {row.status}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td
                                                colSpan="4"
                                                className="px-4 py-4 text-center border-b text-gray-500"
                                            >
                                                No data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </Card>

                        {/* Common Data at Top */}
                        <Box className="flex flex-wrap justify-items-stretch gap-4 mb-8">
                            {commonColumns.map((column) => (
                                <Card key={column.field} className="p-4 gap-2 bg-gray-100 shadow-xl rounded-md flex flex-wrap items-center transition-all duration-200 hover:scale-110 hover:justify-center flex-grow">
                                    <Typography variant="body1" className="font-semibold text-gray-700">
                                        {column.title}:
                                    </Typography>
                                    <Typography variant="body2" className="text-gray-900">
                                        {allData[0][column.field] || "N/A"}
                                    </Typography>
                                </Card>
                            ))}
                        </Box>

                        {/* Steps with Icons and Centered Data */}
                        {
                            [...new Set(columns.map((col) => col.category))].map((category, categoryIndex) => {
                                const categoryColumns = columns.filter((col) => col.category === category);
                                const bgColor = colors[categoryIndex % colors.length];
                                const IconComponent = icons[categoryIndex % icons.length];

                                // Check if all data values in the category are null
                                const allDataNull = categoryColumns.every((column) => {
                                    return allData.every((row) => row[column.field] ? false : true);
                                });

                                console.log("allDataNull", allDataNull);
                                // Set styles for grayscale and disable animation if all data are null
                                const grayscaleStyles = allDataNull ? {
                                    filter: 'grayscale(100%)',
                                    transition: 'none',
                                } : {};

                                return (
                                    <div key={categoryIndex} className="relative gap-0">
                                        <Box
                                            className={`p-2 sm:shadow-inset-custom ${categoryIndex === 0
                                                ? 'sm:border-t-12 sm:border-l-12 sm:border-b-12'
                                                : categoryIndex % 2 === 0
                                                    ? 'sm:border-l-12 sm:border-b-12'
                                                    : 'sm:border-r-12 sm:border-b-12'
                                                }`}
                                            style={{
                                                borderColor: bgColor,
                                                ...grayscaleStyles,  // Apply grayscale styles here
                                            }}
                                        >
                                            <Box
                                                key={categoryIndex}
                                                className="relative flex items-center justify-center"
                                            >
                                                {/* Icon at Center Vertically */}
                                                <div>
                                                    <Box
                                                        className="absolute left-8 sm:left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 sm:w-24 sm:h-24 flex items-center justify-center rounded-full z-0 duration-200 ease-in-out hover:scale-110"
                                                        style={{
                                                            backgroundColor: 'white',
                                                            boxShadow: allDataNull ? 'none' : '0 4px 12px rgba(0, 0, 0, 0.2), 0 -2px 14px rgba(0, 0, 0, 0.06)'
                                                        }}
                                                    />
                                                    <Box
                                                        className="absolute left-8 sm:left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center rounded-full shadow-inner z-10 duration-200 ease-in-out hover:scale-110"
                                                        style={{
                                                            backgroundColor: bgColor,
                                                            ...grayscaleStyles,  // Apply grayscale styles here
                                                            boxShadow: allDataNull ? 'none' : 'inset 0 4px 6px rgba(0, 0, 0, 0.2), inset 0 -2px 4px rgba(0, 0, 0, 0.06)'
                                                        }}
                                                    >
                                                        <IconComponent fontSize="large" className="text-white" />
                                                    </Box>
                                                </div>

                                                {/* Connecting Horizontal Line to Card */}
                                                <Box
                                                    className={`absolute w-1/2 h-1 ${categoryIndex % 2 === 0 ? "left-8 sm:left-0 sm:right-1/2" : "left-8 sm:left-1/2"} transform -translate-y-1/2`}
                                                    style={{
                                                        backgroundColor: bgColor,
                                                        ...grayscaleStyles,  // Apply grayscale styles here
                                                    }}
                                                />

                                                {/* Data Positioned Alternating */}
                                                <Box
                                                    className={`flex w-full ${categoryIndex % 2 === 0 ? 'justify-end sm:justify-start' : 'justify-end'} items-center`}
                                                >
                                                    <Card className={`p-0 ${allDataNull ? '' : 'sm:hover:p-6 drop-shadow-2xl'} transition-all duration-200 ease-in-out rounded-md border-none w-2/3 sm:w-2/5 bg-white relative`}>
                                                        <Card
                                                            variant="outlined"
                                                            className="px-6 py-2 gap-2 rounded-md border-4 shadow-lg bg-gray-50 relative"
                                                            style={{
                                                                borderColor: bgColor,
                                                                ...grayscaleStyles,  // Apply grayscale styles here
                                                            }}
                                                        >
                                                            {/* Category Title */}
                                                            <Typography
                                                                variant="h6"
                                                                className="font-bold text-blue-700 mb-2 text-center"
                                                            >
                                                                {category.replace(/([A-Z])/g, " $1").replace(/^./, (str) =>
                                                                    str.toUpperCase()
                                                                )}
                                                            </Typography>

                                                            {/* Fields for Each Category */}
                                                            <div className="flex flex-wrap gap-x-2 justify-start">
                                                                {categoryColumns.map((column) => {
                                                                    const dataValue = allData[0][column.field];

                                                                    return (
                                                                        <Typography
                                                                            key={column.field}
                                                                            variant="body2"
                                                                            className={`text-gray-700 mb-2 min-h-6 ${dataValue ? "border-2 rounded-md p-2 flex-wrap" : "border-none"
                                                                                }`}
                                                                        >
                                                                            {dataValue ? (
                                                                                <div className="flex flex-wrap gap-2 justify-start">
                                                                                    <strong>{column.title}:</strong> {dataValue || "N/A"}
                                                                                </div>
                                                                            ) : null}
                                                                        </Typography>
                                                                    );
                                                                })}
                                                            </div>
                                                        </Card>
                                                    </Card>
                                                </Box>
                                            </Box>
                                        </Box>
                                    </div>
                                );
                            })
                        }
                    </Box>
                ) : (
                    <div className="box box-body rounded-md shadow-md p-6 bg-white">
                        <Typography variant="body1" className="text-gray-600 text-center">
                            No data found.
                        </Typography>
                    </div>
                )
                )}
        </div>
    );
};

ReportPage.layout = "Contentlayout";
export default ReportPage;
