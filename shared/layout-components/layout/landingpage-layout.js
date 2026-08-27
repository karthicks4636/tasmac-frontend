
import React, { Fragment, useEffect } from "react";
import { Provider } from "react-redux";
const Landingswitcher = dynamic(() => import("../switcher/landingswitcher"), {ssr: false,});
import store from "@/shared/redux/store";
import Backtotop from "../backtotop/backtotop";
import dynamic from "next/dynamic";

const Landingpagelayout = ({ children }) => {
    
    useEffect(() => {
        import("preline");
        
      }, []);
	
  return (
    <Fragment>
    <Provider store={store}>
      <Landingswitcher/>
   {children}
    <Backtotop/>
    <div id="responsive-overlay"></div>
</Provider>
</Fragment>
  );
};

export default Landingpagelayout;
