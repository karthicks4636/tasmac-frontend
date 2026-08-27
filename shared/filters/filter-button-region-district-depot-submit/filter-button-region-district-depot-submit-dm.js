import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import "react-datepicker/dist/react-datepicker.css";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import CancelIcon from '@mui/icons-material/Cancel';

const FilterButtonRegionDistrictDepotSubmitDm = ({ onFilterChange, loading, dmId, dmName, handleCancelFetch }) => {
    // const [selectedDistrict, setSelectedDistrict] = useState(0);
    // const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDepotId, setSelectedDepotId] = useState(0);
    // const [srmId, setSrmId] = useState([]);
    // const [districtId, setDistrictId] = useState([]);
    const [depotId, setDepotId] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [initialLoad, setInitialLoad] = useState(true);

    useEffect(() => {
        if (
            initialLoad &&
            dmId !== null &&
            selectedDepotId !== null
            // srmId !== null
        ) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [selectedDepotId, dmId]);

    useEffect(() => {
        if (dmId) {
            const fetchData = async () => {
                setIsLoading(true);
                setError("");
               
                try {
                    const params = {
                        p_districtId: Number(dmId)
                    };

                    const data = await fetchDynamicData(121, params);
                    setDepotId(data.data || []);
                    console.log("depot dropdown", data);
                    if (data.data) {
                        setDepotId(data.data);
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

    debugger;
    const handleDepotSelection = (values) => {
        setSelectedDepotId(values.value);
    };

    const handleSubmit = () => {
        onFilterChange({
            selectedRegion: 0,
            selectedDistrict: dmId,
            selectedDepotId: selectedDepotId,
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

            {/* Shop Number Dropdown */}
            {dmId && depotId.length > 0 ? (
                <GenericDropdown
                    classProp={`min-w-40`}
                    data={depotId}
                    valueKey="depotId" // Key in data to be used as value
                    labelKey="depotName" // Key in data to be used as label
                    placeholder="--Select Depot --"
                    onSelectionChange={handleDepotSelection}
                />
            ) : null}

            <div className="flex flex-wrap gap-2">
                <MultiColorButton
                    id="buttonSubmit"
                    label="Submit"
                    buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                    onClick={handleSubmit}
                    // disabled={isSubmitDisabled}
                    loading={loading}
                />
                {loading &&
                    <MultiColorButton
                        id="CancelSubmit"
                        label="Cancel"
                        buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                        onClick={handleCancelFetch}
                        disabled={!loading}
                        // loading={!isLoading}
                        icon={<CancelIcon />}
                    />
                }
            </div>
        </div>
    );
};

export default FilterButtonRegionDistrictDepotSubmitDm;
