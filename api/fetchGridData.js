import axios from "axios";

export const fetchGridData = async (tableName) => {
  debugger;
  try {
    const token = localStorage.getItem("token");
    const response = await axios.post(
      `${process.env.API_URL}/SelectMasterRecords`,
      {
        tableName: tableName,
        primaryKeyValue: 0,
      },
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const data = response.data.data[0];
    return data;
  } catch (error) {
    console.error("Failed to load JSON data.", error);
  }
};
