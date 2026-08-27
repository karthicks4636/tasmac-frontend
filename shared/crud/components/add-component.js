import React, { useState } from 'react';
import { inputComponents } from './indexCrud';

const AddRecordComponent = ({ columns, pageTitle, onClose, isLoading, onSubmit }) => {
    // Initialize form data with empty values for all required fields
    const initialFormData = columns.reduce((acc, column) => {
        if (column.isRequired === 'true') {
            acc[column.field] = column.type === 'date' ? null : ''; // Use `null` for date fields, empty string for others
        }
        return acc;
    }, {});

    const [formData, setFormData] = useState(initialFormData);

    const handleChange = (field, value) => {
        setFormData((prevData) => ({
            ...prevData,
            [field]: value,
        }));
    };

    const handleOnSubmit = () => {
        // Call the onSubmit prop and pass the new form data
        onSubmit(formData);
        onClose();
    };

    // Render input field using dynamic input components
    const renderInputField = (column, value) => {
        // Determine the correct component to use based on column type
        const InputComponent = inputComponents[column.type];

        if (!InputComponent) return null;

        return (
            <InputComponent
                label={column.title}
                value={value}
                onChange={(newValue) => handleChange(column.field, newValue)}
                disabled={column.isRequired === 'false'} // Set disabled state if `isRequired` is 'false'
            />
        );
    };

    return (
        <div className="fixed w-full h-full inset-0 flex items-center justify-center z-50">
            <div className="relative p-4 w-full h-full flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-10 overflow-auto">
                <div className="box w-4/5 border-none rounded-md shadow-lg bg-white">
                    <div className="box-header flex justify-between items-center bg-blue-500 p-4 rounded-t-lg">
                        <h5 className="text-white text-lg font-bold">
                            {isLoading ? 'Loading...' : pageTitle || 'Add New Record'}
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
                            columns
                                .filter((column) => column.isRequired === 'true') // Show only required fields
                                .map((column) => (
                                    <div key={column.field} className="space-y-2">
                                        {renderInputField(column, formData[column.field])}
                                    </div>
                                ))
                        )}
                    </div>

                    {/* Submit Button */}
                    <div className="box-footer flex justify-end items-center p-4 rounded-b-lg">
                        <button
                            onClick={handleOnSubmit}
                            className="text-white bg-green-500 hover:bg-green-400 p-2 rounded-md text-xl font-bold active:scale-90"
                        >
                            Add Record
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AddRecordComponent;
