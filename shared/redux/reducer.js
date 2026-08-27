let initialState = {
  lang: "en",
  dir: "ltr",
  dataNavLayout: "vertical",
  class: "light",
  dataHeaderStyles: "light",
  dataMenuStyles: "dark",
  dataVerticalStyle: "overlay",
  StylebodyBg: "107 64 64",
  StyleDarkBg: "93 50 50",
  dataToggled: "",
  dataNavStyle: "",
  horStyle: "",
  dataPageStyle: "regular",
  dataWidth: "fullwidth",
  dataMenuPosition: "fixed",
  dataHeaderPosition: "fixed",
  iconOverlay: "",
  colorPrimaryRgb: "",
  colorPrimary: "",
  bodyBg: "",
  darkBg: "",
  bgImg: "",
  iconText: "",
  body: {
    class: "",
  },
  selectedCompany: 0,
  selectedProduct: 0,
  selectedLine: 0,
  startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)),
  endDate: new Date(),
  reduxRoleId: null,
  reduxRoleName: null,
};

export default function reducer(state = initialState, action) {
  let { type, payload } = action;

  switch (type || action.type) {
    case "ThemeChanger":
      return {
        ...state,
        ...payload, // Update only the properties in payload
      };

    case 'UPDATE_FILTERS':
      const newState = {
        ...state,
        ...payload,
      };
      // console.log('New State:', newState);
      return newState;

    default:
      return state;
  }
}
