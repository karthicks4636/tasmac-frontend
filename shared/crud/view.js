import React, { useState } from 'react';
import { TextField } from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import dayjs from 'dayjs'; // Import dayjs

const ViewDataComponent = ({ columns, row, pageTitle, onClose, isLoading, onSubmit }) => {
    const [formData, setFormData] = useState(row[0]);
    const [isEditMode, setIsEditMode] = useState(false); // Track whether the component is in edit mode

    const handleChange = (field, value) => {
        setFormData((prevData) => ({
            ...prevData,
            [field]: value,
        }));
    };

    const handleOnSubmit = () => {
        // Call the onSubmit prop and pass the updated form data
        onSubmit(formData);
        onClose();
    };

    const renderInputField = (column, value) => {
        if (isEditMode) {
            // If in edit mode, render editable components like text fields and date pickers
            if (column.type === 'date' || column.type === 'datetime') {
                return (
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                        <DatePicker
                            label={column.title}
                            value={value ? dayjs(value) : null}
                            onChange={(newValue) => handleChange(column.field, newValue)}
                            renderInput={(params) => (
                                <TextField
                                    {...params}
                                    fullWidth
                                />
                            )}
                            disabled={column.isRequired === 'false'}
                        />
                    </LocalizationProvider>
                );
            } else {
                return (
                    <TextField
                        label={column.title}
                        value={value || ""}
                        onChange={(e) => handleChange(column.field, e.target.value)}
                        fullWidth
                        InputLabelProps={{
                            size: 'small',
                        }}
                        disabled={column.isRequired === 'false'}
                    />
                );
            }
        } else {
            // If not in edit mode, render as read-only labels and values
            return (
                <div className="flex items-center">
                    <span className="text-lg font-bold text-gray-700">{column.title}: </span>
                    <span className="ml-2 text-lg text-gray-800">{value || 'N/A'}</span>
                </div>
            );
        }
    };

    return (
        <div className="fixed w-full h-full inset-0 flex items-center justify-center z-50">
            <div className="relative p-4 w-full h-full flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-10 overflow-auto">
                <div className="box w-4/5 border-none rounded-md shadow-lg bg-white">

                    {/* Toggle Edit Mode Button using the provided div */}
                    {/* <div className="flex justify-end p-4"> */}
                    <div className="flex absolute top-0 left-0 transform -translate-y-full">
                        <div
                            id="parentElementImageExport"
                            className={`mr-2 p-3 min-w-20 text-lg text-center ${!isEditMode ? 'bg-white text-gray-500 active:scale-90 duration-200' : 'bg-gray-700 text-white active:scale-90 duration-200'} font-bold rounded-t-md w-auto mb-0 select-none cursor-pointer`}
                            onClick={() => setIsEditMode(!isEditMode)}
                        >
                            {isEditMode ? '← Back to View' : 'Edit'}
                        </div>
                    </div>
                    <div className="box-header flex justify-between items-center bg-blue-500 p-4 rounded-t-lg">
                        <h5 className="text-white text-lg font-bold">
                            {isLoading ? 'Loading...' : pageTitle || 'View Details'}
                        </h5>
                        <button
                            onClick={onClose}
                            className="text-white text-2xl font-bold focus:outline-none"
                        >
                            ╳
                        </button>
                    </div>

                    {/* Dynamic Form Content */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 p-6 gap-x-2 gap-y-4">
                        {isLoading ? (
                            <div className="text-center">Loading...</div>
                        ) : (
                            columns.map((column) => (
                                <div key={column.field} className="space-y-2">
                                    {renderInputField(column, formData[column.field])}
                                </div>
                            ))
                        )}
                    </div>

                    {/* Show Submit Button only in Edit Mode */}
                    {isEditMode && (
                        <div className="box-footer flex justify-end items-center p-4 rounded-b-lg">
                            <button
                                onClick={handleOnSubmit}
                                className="text-white bg-blue-500 hover:bg-blue-400 p-2 rounded-md text-xl font-bold active:scale-90"
                            >
                                Update
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ViewDataComponent;
