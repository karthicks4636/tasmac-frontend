import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';

const FilterRegionDistrictDepotSrm = ({ onFilterChange, srmId, srmName }) => {
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [districtId, setDistrictId] = useState([]);
    const [depotList, setDepotList] = useState([]);
    const [depots, setDepots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (
            initialLoad &&
            selectedDistrict !== null &&
            selectedDepot !== null &&
            srmId !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDepot, selectedDistrict, srmId]);

    useEffect(() => {
        if (srmId) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");

                try {
                    const params = { p_regionId: Number(srmId) };
                    const data = await fetchDynamicData(8, params);
                    console.log("district dropdown", data.data);
                    if (data.data) {
                        setDistrictId(
                            data.data && data.data.length > 0
                                ? [
                                    { districtId: "0", districtName: "All Districts" },
                                    ...data.data.map((d) => ({
                                        districtId: d.districtId,
                                        districtName: d.districtName
                                    }))
                                ]
                                : []
                        );
                    } else if (data.response && data.status === false) {
                        console.error("district dropdown error:", data?.response?.data);
                    } else {
                        console.error("district dropdown error:", data.message);
                    }
                } catch (error) {
                    setError("Failed to fetch districts.");
                    console.log(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [srmId]);

    useEffect(() => {
        if (selectedDistrict) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    const params = { p_districtId: Number(selectedDistrict) };
                    const data = await fetchDynamicData(11, params);
                    console.log("depot dropdown", [
                        { depotId: 0, depotName: "All Depots" },
                        ...data.data.map((d) => ({
                            depotId: d.depotId,
                            depotName: d.depotName
                        }))
                    ]);
                    if (data.data) {
                        setDepots(
                            data.data && data.data.length > 0
                                ? [
                                    { depotId: 0, depotName: "All Depots" },
                                    ...data.data.map((d) => ({
                                        depotId: d.depotId,
                                        depotName: d.depotName
                                    }))
                                ]
                                : []
                        );
                    } else if (data.response && data.status === false) {
                        console.error("depot dropdown error:", data?.response?.data);
                    } else {
                        console.error("depot dropdown error:", data.message);
                    }
                } catch (error) {
                    setError("Failed to fetch depots.");
                    console.error(error);
                } finally {
                    setIsLoading(false);
                }
            };
            fetchData();
        }
    }, [selectedDistrict]);

    const handleDistrictSelection = (values) => {
        setDepots([]);
        if (values.value === 0) {
            setSelectedDistrict(0);
            setSelectedDepot(0);
            onFilterChange({
                selectedRegion: srmId,
                selectedDistrict: 0,
                selectedDepot: 0,
            });
        } else {
            setSelectedDistrict(values.value);
            setSelectedDepot(0);
            onFilterChange({
                selectedRegion: srmId,
                selectedDistrict: values.value,
                selectedDepot: 0,
            });
        }
    };

    const handleDepotSelection = (values) => {
        if (values.value === 0) {
            setSelectedDepot(0);
            onFilterChange({
                selectedRegion: srmId,
                selectedDistrict: selectedDistrict,
                selectedDepot: 0,
            });
        } else {
            setSelectedDepot(values.value);
            onFilterChange({
                selectedRegion: srmId,
                selectedDistrict: selectedDistrict,
                selectedDepot: values.value,
            });
        }
    };

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: srmId,
            selectedDistrict: selectedDistrict,
            selectedDepot: selectedDepot,
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {isLoading && <div className="text-center">Loading...</div>}
            {error && <div className="text-red-600">{error}</div>}

            <span className="p-2 rounded-md border-2 border-gray-300 font-semibold text-gray-700">
                Region Name:
                <span className="text-blue-600"> {srmName}</span>
            </span>

            {districtId.length > 0 && srmId !== 0 && (
                <>
                    <GenericDropdown
                        classProp={`min-w-40`}
                        data={districtId}
                        valueKey="districtId"
                        labelKey="districtName"
                        placeholder="--Select District--"
                        onSelectionChange={handleDistrictSelection}
                    />

                    {selectedDistrict && depots.length > 0 ? (
                        <GenericDropdown
                            classProp={`min-w-40`}
                            data={depots}
                            valueKey="depotId"
                            labelKey="depotName"
                            placeholder="--Select Depot--"
                            onSelectionChange={handleDepotSelection}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
};

export default FilterRegionDistrictDepotSrm;
