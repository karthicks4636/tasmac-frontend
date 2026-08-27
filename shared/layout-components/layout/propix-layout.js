
import React, { Fragment, useEffect } from "react";
import { Provider } from "react-redux";
import { useState } from "react";
import Header from "../header/header";
// import Sidebar from "../sidebar/sidebar";
import MuiSidebar from "../muiSidebar/muiSidebar";
import Footer from "../footer/footer";
import Backtotop from "../backtotop/backtotop";
import store from "@/shared/redux/store";
import Switcher from "../switcher/switcher";

const Propixlayout = ({children}) => {
	
	let [MyclassName , setMyClass] = useState("");

	const Bodyclickk = () => {
		if (localStorage.getItem("Syntoverticalstyles") == "icontext") {
			setMyClass("");
		}
	};
	useEffect(() => {
		import("preline");

	}, []);

	return (
		<Fragment>
			<Provider store={store}>
			
			<Switcher/>
			<div className="page">
				<MuiSidebar/>
				<Header/>
				<div className="content">
					<div className="main-content">
						{children}
					</div>
				</div>
				<Footer />
			</div>
			<Backtotop />
			<div id="responsive-overlay"></div>
			</Provider>
		</Fragment>
	);
};

export default Propixlayout;
