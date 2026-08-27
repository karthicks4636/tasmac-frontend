import React from 'react';
import styles from "@/styles/zoom.module.css";

const ErrorModal = ({ message }) => {
    return (
        <div className="absolute inset-0 flex items-center justify-center rounded-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-40 mt-2">
            <div className="bg-white p-8 rounded-md border-none drop-shadow-lg">
                <span className='font-bold'>
                    <div className={styles.errorLoader}></div>
                    <br />
                    {message}
                </span>
            </div>
        </div>
    );
};

export default ErrorModal;
