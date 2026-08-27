// ErrorMessages.js
export const errorMessages = {
    // Network and connectivity errors
    ERR_NETWORK: {
        default: `Network Error: Unable to connect to the server.`,
        "504": `Error Code: ERR_NETWORK. 504 Gateway Timeout: The server took too long to respond. Please try again later.`,
        "502": `502 Bad Gateway: The server encountered an error. Please try again later.`,
    },

    // Timeout errors
    ECONNABORTED: `Request Timeout: The server took too long to respond. Please try again later.`,

    // Client-side errors
    ERR_BAD_REQUEST: `Bad Request: The request sent to the server was invalid. Please check your input and try again.`,
    ERR_UNAUTHORIZED: `Unauthorized: You are not authorized to access this resource. Please log in and try again.`,
    ERR_FORBIDDEN: `Forbidden: You do not have permission to access this resource.`,
    ERR_NOT_FOUND: `Not Found: The requested resource could not be found.`,

    // Server-side errors
    ERR_INTERNAL_SERVER: `Internal Server Error: The server encountered an error. Please try again later.`,
    ERR_BAD_RESPONSE: {
        default: `Server Error: Received an invalid response from the server. Please contact support if the issue persists.`,
        "504": `504 Gateway Timeout: The server took too long to respond. Please try again later.`,
        "502": `502 Bad Gateway: The server encountered an error. Please try again later.`,
    },

    // Other common errors
    ERR_CANCELED: `Request Canceled: The request was canceled. Please try again.`,
    ERR_FR_TOO_MANY_REDIRECTS: `Too Many Redirects: The server is misconfigured. Please contact support.`,
    ERR_CONFLICT: `Conflict: The request could not be completed due to a conflict with the current state of the resource.`,

    // Default fallback
    default: `An unexpected error occurred. Please try again later or contact support.`,
};
