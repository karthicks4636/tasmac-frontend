import React from 'react';

const ReadOnlyInput = ({ label, value }) => {
    return (
        <div className="flex items-center flex-wrap">
            <span className="text-lg font-bold text-gray-700">{label}: </span>
            <span className="ml-2 text-lg text-gray-800 break-words whitespace-normal max-w-full">{value || 'N/A'}</span>
        </div>
    );
};

export default ReadOnlyInput;
