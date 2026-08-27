// ErrorHandler.js
import { errorMessages } from "./error-messages";

/**
 * Get the error message based on the error object.
 * @param {Object} error - The error object (e.g., from Axios or other API call).
 * @returns {string} - A user-friendly error message.
 */
export const getErrorMessage = (error) => {
    const messageSet = errorMessages[error.code] || errorMessages.default;

    // Handle specific cases with nested objects (e.g., ERR_NETWORK, ERR_BAD_RESPONSE)
    if (typeof messageSet === "object") {
        if (error.message?.includes("504")) {
            return messageSet["504"];
        } else if (error.message?.includes("502")) {
            return messageSet["502"];
        }
        return messageSet.default;
    }

    // Return the default message for other error codes
    return messageSet;
};
