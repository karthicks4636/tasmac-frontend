// filterReducer.js
const initialState = {
    selectedCompany: 0,
    selectedProduct: 0,
    selectedLine: 0,
    startDate: new Date("06/01/2023"),
    endDate: new Date(),
  };
  
  const filterReducer = (state = initialState, action) => {
    switch (action.type) {
      case 'UPDATE_FILTERS':
        return {
          ...state,
          ...action.payload,
        };
      default:
        return state;
    }
  };
  
  export default filterReducer;
  