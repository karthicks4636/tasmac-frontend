import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';

const FilterRegionDistrictDepotDm = ({ onFilterChange, dmId, dmName }) => {
    const [selectedDepot, setSelectedDepot] = useState(0);
    const [depots, setDepots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (
            initialLoad &&
            dmId !== null &&
            selectedDepot !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDepot, dmId]);

    useEffect(() => {
        if (dmId) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
                try {
                    const params = {
                        p_districtId: Number(dmId)
                    };

                    const data = await fetchDynamicData(126, params);
                    console.log("depot dropdown", [
                        { depotId: 0, depotName: "All Depots" },
                        ...data.data.map((depot) => ({
                            depotId: Number(depot.depotId),
                            depotName: depot.depotName
                        }))
                    ]);
                    if (data.data) {
                        setDepots(
                            data.data && data.data.length > 0 ?
                                [
                                    { depotId: "0", depotName: "All Depots" },
                                    ...data.data.map((depot) => ({
                                        depotId: depot.depotId,
                                        depotName: depot.depotName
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
    }, [dmId]);

    const handleDepotSelection = (values) => {
        if (values.value === 0) {
            setSelectedDepot(0);
            onFilterChange({
                selectedRegion: 0,
                selectedDistrict: dmId,
                selectedDepot: 0,
            });
        } else {
            setSelectedDepot(values.value);
            onFilterChange({
                selectedRegion: 0,
                selectedDistrict: dmId,
                selectedDepot: values.value,
            });
        }
    };

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: 0,
            selectedDistrict: dmId,
            selectedDepot: selectedDepot,
        });
    };

    return (
        <div className='box box-body py-3 z-30 flex-row items-center justify-start flex-wrap gap-2 border-none drop-shadow-lg'>
            {/* Display Loader */}
            {isLoading && <div className="text-center">Loading...</div>}

            {/* Display Error Message */}
            {error && <div className="text-red-600">{error}</div>}

            <span className="p-2 rounded-md border-2 border-gray-300 font-semibold text-gray-700"> District Name:
                <span className="text-blue-600"> {dmName}</span>
            </span>

            {/* Depot Dropdown */}
            {dmId && depots.length > 0 ? (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={depots}
                    valueKey="depotId" // Key in data to be used as value
                    labelKey="depotName" // Key in data to be used as label
                    placeholder="--Select Depot--"
                    onSelectionChange={handleDepotSelection}
                />
            ) : null}
        </div>
    );
};

export default FilterRegionDistrictDepotDm;