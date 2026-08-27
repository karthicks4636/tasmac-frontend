const LandingLoader = () => {

    return (
        Array.from({ length: 21 }).map((_, index) => (
            <div key={index} className="flex bg-white aspect-w-1 aspect-h-1 h-full w-full rounded-full drop-shadow-lg z-0">
                <div
                    className=" flex-center scale-90 box text-gray-800 text-base font-bold rounded-full overflow-hidden bg-gradient-to-b from-indigo-400 to-blue-200 transition-all aspect-w-1 aspect-h-1 duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-90 before:absolute before:top-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-blue-500 before:to-blue-300 before:transition-all before:duration-300 before:ease-in-out hover:before:left-0 z-10"
                    style={{
                        border: "none",
                        boxShadow: "6px 6px 12px #c5c5c5",
                        userSelect: "none",
                    }}
                    // onClick={() => handleLandingClick(menu.link)}
                >
                    <div className="box-body animate-pulse">
                    <ul className="mt-5 space-y-3">
                            <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                            <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                            <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                            <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                        </ul>
                    </div>
                </div>
            </div>
        ))
    );
}
export default LandingLoader;

