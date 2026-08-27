import React, { useEffect } from "react";

const Backtotop = () => {
	const screenUp = () => {
		window.scrollTo(0, 0);
	};

	useEffect(() => {
		const handleScroll = () => {
			const color = document.getElementsByClassName("scrollToTop")[0];
			if (color) {
				window.scrollY > 100 ? (color.style.display = "flex") : (color.style.display = "none");
			}
		};

		window.addEventListener("scroll", handleScroll);

		return () => {
			window.removeEventListener("scroll", handleScroll);
		};
	}, []);
	return (
		<div className="scrollToTop drop-shadow-lg active:scale-90" onClick={screenUp}
			style={{
				border: '5px solid #eeecec',
				backgroundImage: 'radial-gradient(circle at 30% 107%, #af40ff 0%, #505151 5%, #5b42f3 60%, #00ddeb 90%)',
				boxShadow: '4px 8px 16px rgba(0, 0, 0, 0.2), -4px -8px -16px rgba(0, 0, 0, 0.2)',
			}}
		>
			<span className="arrow"><i className="ri-arrow-up-s-fill text-xl"></i></span>
		</div>
	);
};

export default Backtotop;
