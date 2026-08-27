
export const ThemeChanger = (value) => async (dispatch) => {
  dispatch({
    type: "ThemeChanger",
    payload: value,
  });
};

export const updateFilters = (filterData) => {
  return {
    type: 'UPDATE_FILTERS',
    payload: filterData,
  };
};
  //  jfgfytfutf