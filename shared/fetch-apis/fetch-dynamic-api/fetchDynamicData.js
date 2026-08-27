import axios from "axios";
import apiConfig from "@/shared/fetch-apis/fetch-dynamic-api/dynamicRoute.json";

const fetchDynamicData = async (apiId, params, options = {}) => {
  try {
    const apiConfigData = apiConfig.find(api => api.apiId === apiId);
console.log("EncryptedId: ",apiId);
    if (!apiConfigData) {
      throw {
        status: false,
        response: {
          data: {
            error: true,
            message: `API with ID ${apiId} not found in the configuration.`,
          },
        },
      };
    }

    const { endPoint, method, isTokenRequired } = apiConfigData;

    const headers = {
      "Content-Type": "application/json",
    };

    // Add Authorization header if token is required
    if (isTokenRequired) {
      const token = localStorage.getItem("token");
      if (!token)
        throw {
          status: false,
          response: {
            data: {
              error: true,
              message: "Authorization token not found.",
            },
          },
        };
      headers.Authorization = `Bearer ${token}`;
    }

    // Prepare request body
    const requestBody = {};
    if (apiConfigData.params && apiConfigData.params.length > 0) {
      apiConfigData.params.forEach(param => {
        if (param.isRequired && (params[param.name] === undefined || params[param.name] === null)) {
          throw {
            status: false,
            response: {
              data: {
                error: true,
                message: `Missing required parameter: ${param.name}`,
              },
            },
          };
        }
        requestBody[param.name] = params[param.name] !== undefined ? params[param.name] : null;
      });
    }

    // Extract signal from options
    const { signal } = options;

    // Make the API call dynamically
    const response = await axios({
      url: `${process.env.API_URL}${endPoint}`,
      method: method.toLowerCase(),
      headers,
      data: method.toLowerCase() === "post" ? requestBody : null,
      signal, // Attach the signal to axios config
    });

    return response.data;
  } catch (error) {
    if (axios.isCancel(error)) {
      console.log("Request canceled:", error);
    } else {
      console.error("Error fetching data in fetchDynamicData:", error);
    }
    return error;
  }
};

export default fetchDynamicData;
