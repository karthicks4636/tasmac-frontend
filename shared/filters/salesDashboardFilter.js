import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import MuiButton from "@/shared/layout-components/buttons/muiButton";
import RegionDropdown from "../layout-components/dropdown/regionDropdown";
import MonthDropdown from "../layout-components/dropdown/monthDropdown";
import DistrictDropdown from "../layout-components/dropdown/districtDropdown";
import TalukaDropdown from "../layout-components/dropdown/talukaDropdown";

const SalesDashboardFilter = ({ onFilterChange }) => {
    const [selectedTaluka, setSelectedTaluka] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (
            initialLoad &&
            selectedRegion !== null &&
            selectedMonth !== null &&
            selectedDistrict !== null &&
            selectedTaluka !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedRegion, selectedMonth, selectedDistrict, selectedTaluka]);

    const handleTalukaChange = (value) => {
        setSelectedTaluka(value);
        // setSelectedDistrict(null);
        // setSelectedRegion(null);
    };

    const handleDistrictChange = (value) => {
        setSelectedDistrict(value);
        setSelectedTaluka(null);
        // setSelectedRegion(null);
    };

    const handleMonthChange = (value) => {
        setSelectedMonth(value);
    };

    const handleRegionChange = (value) => {
        setSelectedRegion(value);
        // if (!initialLoad) {
            setSelectedDistrict(null);
            setSelectedTaluka(null);
        // }
    };

    const handleSubmit = () => {

        onFilterChange({
            selectedRegion: selectedRegion,
            selectedMonth: selectedMonth,
            selectedDistrict: selectedDistrict,
            selectedTaluka: selectedTaluka,
        });
    };

    return (
        <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
            <div className="flex justify-between items-center box-header" style={{ border: "none", flexWrap: "wrap" }}>
                <div className="flex-1 mr-2" style={{ position: "relative" }}>
                    <RegionDropdown
                        onStateChange={handleRegionChange}
                        isRequired={false}
                    // clearSelectionTrigger={selectedDistrict ? true : false}
                    // submitted={submitted}
                    />
                </div>
                <div className="flex-1 mr-2" style={{ position: "relative" }}>
                    <DistrictDropdown
                        onStateChange={handleDistrictChange}
                        isRequired={false}
                        clearSelectionTrigger={!selectedDistrict ? true : false}
                        // clearSelectionTrigger={selectedRegion ? true : false}
                        p_regionId={selectedRegion?.regionId}
                    // submitted={submitted}
                    />
                </div>
                <div className="flex-1 mr-2" style={{ position: "relative" }}>
                    <TalukaDropdown
                        onStateChange={handleTalukaChange}
                        isRequired={false}
                        clearSelectionTrigger={!selectedTaluka ? true : false}
                        p_districtId={selectedDistrict?.districtId}
                    // submitted={submitted}
                    />
                </div>
                <div className="flex-1 mr-2" style={{ position: "relative" }}>
                    <MonthDropdown
                        onStateChange={handleMonthChange}
                        isRequired={false}
                    // submitted={submitted}
                    />
                </div>
                <MuiButton id="buttonSubmit" label="Submit" onClick={handleSubmit} />
            </div>
        </div>
    )
};

SalesDashboardFilter.layout = "Contentlayout";

export default SalesDashboardFilter;