const Loader = () => {

    return (
        <div className="flex animate-pulse">
            <div className="ltr:ml-4 rtl:mr-4 mt-2 w-full">
                <h3 className="h-4 bg-gray-200 rounded-sm dark:bg-black/20" style={{ width: "40%" }}></h3>
                <ul className="mt-5 space-y-3">
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li className="w-full h-4 bg-gray-200 rounded-sm dark:bg-black/20"></li>
                    <li></li>
                    <li></li>
                </ul>
            </div>
        </div>
    );
}
export default Loader;