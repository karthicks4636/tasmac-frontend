
import Link from "next/link";
import React from "react";

const PageHeader = (props) => {
//  const currentDate = new Date();
//     const formattedDate = currentDate.toLocaleDateString('en-US', {
//         year: 'numeric',
//         month: 'long',
//         day: 'numeric',
//     });
	return (
		<div className="block justify-between page-header md:flex" style={{ padding: '1%', userSelect: "none" }}>
			{/* <div>
				<h3 className="text-gray-700 hover:text-gray-900 dark:text-white dark:hover:text-white text-2xl font-small">{props.currentpage}</h3>
				<h6>{props.lastUpdatedDate}</h6>
			</div> */}
			<ol className="flex items-center whitespace-nowrap min-w-0">
				<li className="text-sm">
					<Link className="flex items-center font-semibold text-primary hover:text-primary dark:text-primary truncate" href="#!">{props.activepage}
						<i className="ti ti-chevrons-right flex-shrink-0 mx-3 overflow-visible text-gray-300 dark:text-gray-300 rtl:rotate-180"></i>
					</Link>
				</li>
				<li className="text-sm text-wrap text-gray-500 hover:text-primary dark:text-white/70 " aria-current="page">{props.mainpage}</li>
				<li className="text-sm">
					<Link className="flex items-center font-semibold text-primary hover:text-primary dark:text-primary truncate" href="#!">
						<i className="ti ti-chevrons-right flex-shrink-0 mx-3 overflow-visible text-gray-300 dark:text-gray-300 rtl:rotate-180"></i>
					</Link>
				</li>
				<li className="text-sm text-gray-500 font-bold hover:text-primary dark:text-white/70 " aria-current="page">{props.currentUser}</li>&nbsp;
				<li className="text-sm text-gray-500 hover:text-primary dark:text-white/70 " aria-current="page">{props.currentRole}</li>
			</ol>
			{props.dropdown}
		</div>
	);
};

export default PageHeader;
