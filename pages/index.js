import { useEffect, useState } from 'react';
import fetchCurrentUser from '@/shared/auth/fetchCurrentUser';
import DashboardLandingFetchMenusAndParentIds from '@/shared/fetch-apis/dashboard-landing-fetchMenusAndParentIds';
import Footer from "@/shared/layout-components/footer/footer";
import styles from "@/styles/zoom.module.css";
import '@fortawesome/fontawesome-free/css/all.min.css';
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";

export default function Dashboard() {
    const [menuData, setMenuData] = useState([]);
    const [navData, setNavData] = useState([]);
    const [roleId, setRoleId] = useState(null);
    const [userId, setUserId] = useState(null);
    const [menuId, setMenuId] = useState(1); // Set default menuId as 1

    useEffect(() => {
        const fetchData = async () => {
            try {
                const menu = await fetchCurrentUser();
                const parsedMenu = JSON.parse(menu);

                setUserId(parsedMenu.uid);
                setRoleId(parsedMenu.rid);
                localStorage.setItem('roleId', parsedMenu.rid);
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchData();
    }, []);

    // Function to fetch menu data based on menuId
    useEffect(() => {
        checkAndHandleSession();
        const fetchMenuData = async () => {
            try {
                // const roleIdFromStorage = localStorage.getItem('roleId');
                const response = await DashboardLandingFetchMenusAndParentIds(menuId, roleId);
                console.log('menu items:', response);
                const data = response.data;

                setNavData(
                    data[1][0].parent_ids_titles ? data[1]
                        : data[2][0].parent_ids_titles ? data[2]
                            : []
                );
                setMenuData(data[0] || []);
            } catch (error) {
                console.error('Failed to fetch menu items:', error);
            }
        };
        if (roleId) {
            fetchMenuData(); // Call this function every time menuId changes
        }
    }, [menuId, roleId]); // Dependency array includes menuId

    // Function to handle menu item click
    const handleMenuClick = (id) => {
        setMenuId(id); // Update menuId state when item is clicked
    };

    const populateMenuItems = () => {
        return menuData.map(item => (
            <a
                key={item.id}
                className="flex flex-col aspect-w-1 aspect-h-1 items-center justify-center text-gray-100 hover:text-gray-800 p-4 rounded-md bg-[radial-gradient(circle_at_30%_107%,_#af40ff_0%,_#505151_5%,_#5b42f3_60%,_#00ddeb_90%)] hover:bg-gradient-to-tr hover:from-blue-800 hover:to-cyan-200 hover:scale-110 active:scale-100 duration-200"
                style={{ boxShadow: "6px 6px 12px rgba(0, 0, 0, 0.3)", border: "5px solid #eeecec" }}
                onClick={item.href && item.href !== '#' ? null : () => handleMenuClick(item.id)} // Conditionally handle click
                href={item.href}
                target={item.href && item.href !== '#' ? "_parent" : undefined} // Use target only if href is valid
            >
                <div className='flex flex-col items-center justify-center text-center text-wrap font-bold'>
                    <i className={`${item.panelIcon} text-2xl mb-2`}></i>

                    {/* Title centered below the icon */}
                    <div className="text-xs md:text-lg cursor-pointer p-4">{item.title}</div>
                </div>
            </a>
        ));
    };

    const populateNavigationBar = () => {
        return navData.length ? navData.map((item, index) => {
            // Split the comma-separated values first
            const items = item.parent_ids_titles.split(', ');

            // Map over each comma-separated value and split it by ': ' to get id and title
            return items.map((navItem, navIndex) => {
                const [id, title] = navItem.split(': ');

                return (
                    <h1
                        key={id || `${index}-${navIndex}`} // Use 'id' if available, otherwise a combination of index
                        className="text-lg p-1 cursor-pointer text-white select-none active:scale-90"
                        onClick={() => handleMenuClick(id)} // Trigger the click handler with the id
                    >
                        {`${title} >>`} {/* Display the title followed by >> */}
                    </h1>
                );
            });
        }) : null;
    };

    return (
        <div className='bg-white'>
            <img
                src={process.env.LANDING_IMAGE}
                alt="logo"
                className="fixed inset-0 z-0 mx-auto block blur-md bg-opacity-75"
            />
            <div className="flex flex-col h-screen">
                {/* Navigation Bar */}
                <nav className={`${styles.header} p-2`}>
                    <div className="container mx-auto font-bold flex items-center space-x-4 select-none" id="navbar">
                        {populateNavigationBar()}
                    </div>
                </nav>

                {/* Main Content */}
                <main className="flex-1 p-4">
                    <div className="grid grid-cols-1 px-20 sm:px-60 sm:py-24 select-none" id="menuGrid">
                        <div className='grid grid-cols-1 gap-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 p-0'>
                            {populateMenuItems()}
                        </div>
                    </div>
                </main>

                {/* <div className="p-4 bg-gray-100 text-center">
                    <button
                        onClick={() => handleMenuClick(1)} // Go back to menuId = 1 (default)
                        className="px-4 py-2 bg-blue-500 text-white rounded-md shadow-md"
                    >
                        Go to Main Menu
                    </button>
                </div> */}
                {/* <div className="bg-stone-50 drop-shadow-xl my-8">
                    <Footer />
                </div> */}
            </div>
        </div>
    );
}
