import dynamic from "next/dynamic";
const Select = dynamic(() => import("react-select"), { ssr: false });
import React, { useState, useEffect } from "react";
import MultiColorButton from "@/component/multicolorButton";
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import Alert from '@mui/material/Alert';
import CancelIcon from '@mui/icons-material/Cancel';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import AdsClickRoundedIcon from '@mui/icons-material/AdsClickRounded';

const ActiveInActiveFilter = ({ onFilterChange, loading, handleCancelFetch }) => {
    const [userTypes, setUserTypes] = useState([]);
    const [selectedUserType, setSelectedUserType] = useState(null);
    const [userRoles, setUserRoles] = useState([]);
    const [selectedUserRole, setSelectedUserRole] = useState(null);
    const [status, setStatus] = useState(1);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);
    const [isSubmitDisabled, setIsSubmitDisabled] = useState(true);
    const [submitButtonText, setSubmitButtonText] = useState("Submit");
    const [initialLoad, setInitialLoad] = useState(true);
    const [resetRoleDropdown, setResetRoleDropdown] = useState(false);

    // Fetch all user types
    useEffect(() => {
        const fetchUserTypes = async () => {
            try {
                const data = await fetchDynamicData(204);
                if (data.data) {
                    const mappedUserTypes = data.data.map(type => ({
                        userTypeId: type.UserTypeId,
                        userTypeName: type.TypeOfUser
                    }));
                    setUserTypes(mappedUserTypes);
                } else {
                    setError(data.message || "Failed to fetch user types");
                }
            } catch (error) {
                console.error("Error fetching user types:", error);
                setError("Error fetching user types");
            }
        };
        fetchUserTypes();
    }, []);

    // Fetch user roles based on selected user type
    useEffect(() => {
        const fetchUserRoles = async () => {
            if (selectedUserType !== null) {
                try {
                    const params = { p_userTypeId: selectedUserType };
                    const data = await fetchDynamicData(205, params);
                    if (data.data) {
                        const mappedRoles = data.data.map(role => ({
                            roleId: role.RoleId,
                            roleName: role.Roles_Name
                        }));
                        setUserRoles(mappedRoles);
                        setSelectedUserRole(null); // Reset selected role
                        setResetRoleDropdown(prev => !prev); // Trigger dropdown reset
                    } else {
                        setError(data.message || "Failed to fetch user roles");
                    }
                } catch (error) {
                    console.error("Error fetching user roles:", error);
                    setError("Error fetching user roles");
                }
            } else {
                setUserRoles([]);
                setSelectedUserRole(null);
            }
        };
        fetchUserRoles();
    }, [selectedUserType]);

    // Enable/disable submit button based on selections
    useEffect(() => {
        const allFiltersSelected = selectedUserType !== null;
        setIsSubmitDisabled(!allFiltersSelected);

        if (initialLoad && allFiltersSelected) {
            handleSubmit();
            setInitialLoad(false);
        }
    }, [refreshKey, selectedUserType, selectedUserRole, initialLoad]);


    const handleRefresh = () => {
        setRefreshKey(prevKey => prevKey + 1);
    };

    const handleSubmit = () => {
        setSubmitButtonText("Refresh");
        onFilterChange({
            selectedUserTypeId: selectedUserType,
            selectedRoleId: selectedUserRole,
            selectedIsActive: status
        });
    };

    const handleUserTypeSelection = (value) => {
        setSelectedUserType(value.value);
        setSubmitButtonText("Submit");
        setSelectedUserRole(null); // Reset role selection when user type changes
    };

    const handleUserRoleSelection = (value) => {
        setSelectedUserRole(value.value);
        setSubmitButtonText("Submit");
    };

    const handleStatusChange = (e) => {
        setStatus(Number(e.target.value));
        setSubmitButtonText("Submit");
    };

    const handleReset = () => {
        setSelectedUserType(null);
        setSelectedUserRole(null);
        setStatus(1);
        setSubmitButtonText("Submit");
        setError("");
        onFilterChange({
            selectedUserTypeId: null,
            selectedRoleId: null,
            selectedIsActive: 1
        });
    };

    return (
        <div className="box" style={{ padding: "1px", boxShadow: "2px 2px 8px rgba(0, 0, 0, 0.15)", border: "none" }}>
            <div className="py-4 flex justify-between items-center box-body flex-wrap gap-2">
                <div className="flex flex-wrap justify-start items-center gap-y-2">
                    {/* User Type Dropdown */}
                    {userTypes.length > 0 && (
                        <div className="flex items-center flex-wrap">
                            <div className="flex-1 min-w-40 mr-2">
                                <GenericDropdown
                                    classProp={`w-full`}
                                    data={userTypes}
                                    valueKey="userTypeId"
                                    labelKey="userTypeName"
                                    placeholder="Select User Type"
                                    onSelectionChange={handleUserTypeSelection}
                                    value={selectedUserType ? {
                                        value: selectedUserType,
                                        label: userTypes.find(type => type.userTypeId === selectedUserType)?.userTypeName
                                    } : null}
                                />
                            </div>
                        </div>
                    )}

                    {/* User Role Dropdown (dependent on User Type) */}
                    {selectedUserType !== null && (
                        <div className="flex items-center flex-wrap">
                            <div className="flex-1 min-w-40 mr-2">
                                <GenericDropdown
                                    key={`role-dropdown-${resetRoleDropdown}`} // Force re-render when user type changes
                                    classProp={`w-full`}
                                    data={userRoles}
                                    valueKey="roleId"
                                    labelKey="roleName"
                                    placeholder="Select Role"
                                    onSelectionChange={handleUserRoleSelection}
                                    value={selectedUserRole ? {
                                        value: selectedUserRole,
                                        label: userRoles.find(role => role.roleId === selectedUserRole)?.roleName
                                    } : null}
                                    isDisabled={userRoles.length === 0}
                                />
                            </div>
                        </div>
                    )}

                    {/* Status Radio Buttons */}
                    <div className="flex items-center flex-wrap">
                        <div className="flex items-center space-x-4 mr-4">
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                    className="form-radio"
                                    name="status"
                                    value={1}
                                    checked={status === 1}
                                    onChange={handleStatusChange}
                                />
                                <span className="ml-2">Active</span>
                            </label>
                            <label className="inline-flex items-center">
                                <input
                                    type="radio"
                                    className="form-radio"
                                    name="status"
                                    value={0}
                                    checked={status === 0}
                                    onChange={handleStatusChange}
                                />
                                <span className="ml-2">Inactive</span>
                            </label>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2">
                        {submitButtonText === "Refresh" ? (
                            <MultiColorButton
                                id="buttonRefresh"
                                label="Refresh"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                isRefreshed={handleRefresh}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={<RefreshRoundedIcon />}
                            />
                        ) : (
                            <MultiColorButton
                                id="buttonSubmit"
                                label="Submit"
                                buttonColor="bg-blue-600 hover:bg-blue-500 min-w-32 w-auto min-h-9"
                                onClick={handleSubmit}
                                disabled={isSubmitDisabled}
                                loading={loading}
                                icon={<AdsClickRoundedIcon />}
                            />
                        )}

                        <MultiColorButton
                            id="buttonReset"
                            label="Reset"
                            buttonColor="bg-gray-600 hover:bg-gray-500 min-w-32 w-auto min-h-9"
                            onClick={handleReset}
                            icon={<CancelIcon />}
                        />

                        {loading && (
                            <MultiColorButton
                                id="CancelSubmit"
                                label="Cancel"
                                buttonColor="bg-red-600 hover:bg-red-500 w-auto min-h-9"
                                onClick={handleCancelFetch}
                                disabled={!loading}
                                icon={<CancelIcon />}
                            />
                        )}
                    </div>
                </div>
            </div>
            {error && (
                <div className="select-none">
                    <Alert severity="error">{error}</Alert>
                </div>
            )}
        </div>
    );
};

export default ActiveInActiveFilter;
