import axios from "axios";

const FetchDropDown = async (tableName, columnName) => {
  debugger;
  try {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      `${process.env.API_URL}/getDropDownValues`,
      {
        tableName: `${tableName}`,
        columnName: `${columnName}`,
      },
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const dropDownData = response.data;
    return dropDownData;
  } catch (error) {
    console.error("Failed to fetch Dropdown.", error);
  }
};

export default FetchDropDown;
