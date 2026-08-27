import React, { useEffect, useState } from "react";
import Link from "next/link";
import styles from "@/styles/zoom.module.css";
import Seo from "@/shared/layout-components/seo/seo";
import PageHeader from "@/shared/layout-components/page-header/pageheader-2";
import Loader from "@/shared/layout-components/loader/loader";
import LandingLoader from "@/shared/layout-components/loader/landingLoader";
import UserDropdown from '@/shared/layout-components/page-header/userDropdown';
import FetchLandingPage from "@/shared/data/landingPage/fetchLandingPage";
import Footer from "@/shared/layout-components/footer/footer";
import { checkAndHandleSession, handleSessionExpired } from "@/shared/auth/commonSessionAuth";
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import SearchData from "@/component/searchFunction";
import fetchCurrentUser from "@/shared/auth/fetchCurrentUser";
import DashboardGetUserData from "@/shared/fetch-apis/dashboardGetUserData";

const LandingPage = () => {
    const [roleName, setRoleName] = useState("");
    const [isClient, setIsClient] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState("");
    const [menList, setMenuList] = useState([]);
    const [roleId, setRoleId] = useState(1);
    const [userId, setUserId] = useState(1);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const menu = await fetchCurrentUser();
                // console.log("cookie", menu.uname, JSON.parse(menu).uname);
                // setCurrentUser(JSON.parse(menu).uname);
                setUserId(JSON.parse(menu).uid);
                // setUserPass(JSON.parse(menu).psw);
                setRoleId(JSON.parse(menu).rid);
                // localStorage.setItem('currentUser', JSON.parse(menu).uname);
                localStorage.setItem('roleId', JSON.parse(menu).rid);
            } 
            catch (error) {
                console.error('Error fetching data:', error);
            }
        };

            fetchData();
    }, []);

      useEffect(() => {
        const fetchData = async () => {
          setIsLoading(true);
          try {
            if (userId) {
              const userData = await DashboardGetUserData(userId);
              setCurrentUser(userData?.data[0][0].displayName);
              localStorage.setItem('currentUser', userData?.data[0][0].displayName);
               setRoleName(userData?.data[0][0].roleName);
              // setRoleId(roleId);
            }
          } catch (error) {
            console.error('Error fetching data:', error);
          }
          finally {
            setIsLoading(false);
          }
        };
    
        fetchData();
      }, [userId]);

    useEffect(() => {
        checkAndHandleSession();
        const fetchData = async () => {
            // setIsLoading(true);
            try {
                // setRoleName(localStorage.getItem('roleName'));
                // setRoleId(localStorage.getItem('roleId'));
                // setCurrentUser(localStorage.getItem('currentUser'));
                // if(roleName){
                    const menu = await FetchLandingPage(roleId,1);
                    setMenuList(menu);
                // }
            } 
            catch (error) {
                console.error('Error fetching data:', error);
            }
            // finally {
            //     setIsLoading(false);
            // }
        };

        fetchData();
    }, [roleName, roleId, currentUser]);

    const handleLandingClick = (path) => {
        try {
            if (window.parent !== window) {
                window.parent.location.href = path;
            } else {
                window.location.href = path;
                // window.open(path, '_blank');
            }
        } catch (error) {
            console.error("Path not found:", error);
        }
    };    

    const handleUserChange = async (values) => {
        setIsLoading(true);
        localStorage.setItem('roleId', values.roleId);
        localStorage.setItem('roleName', values.roleName);
        setRoleId(values.roleId);
        setCurrentUser(values.roleName);
        setIsLoading(false);
    };

    const handleSearchChange = (event) => { setSearchQuery(event.target.value); };
    const filteredData = SearchData(menList, searchQuery);
    
    return (
        <div>
            <Seo title="Dashboards" />
            <div className={`${styles.header} mx-10 mt-8`}> 
                {/* "bg-stone-50 drop-shadow-xl mx-10 mt-8" */}
                <PageHeader
                    // currentUser={`${currentUser} : ${roleName}` || ""}
                    currentUser={`${currentUser} : ` || ""}
                    currentRole={` ${roleName}` || ""} 
                    dropdown={menList ?
                        <KeywordSearchBox
                            type="text"
                            id="keywordsearch"
                            name="keywordsearch"
                            className='h-8 text-gray-600'
                            // style={{ height: '20%' }}
                            placeholder="--Search Module--"
                            value={searchQuery}
                            onChange={handleSearchChange}
                        /> : ""}
                    activepage="TASMAC"
                    mainpage="Dashboards"
                />
            </div>
            {/* <div className="grid grid-cols-7 gap-6 p-10"> */}
            <div className="mx-10 grid grid-cols-5">
            {/* <UserDropdown onUserChange={handleUserChange} /> */}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7 2xl:grid-cols-8 gap-6 p-10">
                {/* {Array.from({ length: 15 }).map((_, index) => ( */}
                {menList && menList.length > 0 ? (filteredData.map((menu, index) => (
                    <div key={index} className="flex bg-white aspect-w-1 aspect-h-1 h-full w-full drop-shadow-lg z-0">
                        <div
                            className=" flex-center scale-90 box text-gray-800 text-base font-bold overflow-hidden bg-gradient-to-b from-indigo-800 to-blue-300 transition-all aspect-w-1 aspect-h-1 duration-200 ease-in-out shadow-md hover:scale-100 hover:text-white hover:shadow-lg active:scale-90 before:absolute before:top-0 before:-left-full before:w-full before:h-full before:bg-gradient-to-r before:from-blue-500 before:to-blue-300 before:transition-all before:duration-300 before:ease-in-out hover:before:left-0 z-10"
                            style={{
                                border: "none",
                                boxShadow: "6px 6px 12px #c5c5c5",
                                userSelect: "none",
                            }}
                            onClick={() => handleLandingClick(menu.link)}
                        >
                            <div className="box-body">
                                <div className="mt-6 mb-2 text-center">
                                    <h1>
                                        <i class={`${menu.icon}`}></i>
                                    </h1>
                                </div>
                                <div className="flex justify-around">
                                    <div className="flex-1 px-4">
                                        <div className="my-auto text-center">
                                            {menu.pageName}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))) : (<LandingLoader />)}
            </div>
            <div className="bg-stone-50 drop-shadow-xl mx-10 my-8">
                <Footer />
            </div>
        </div>
    );
};
LandingPage.layout = "Authenticationlayout";
export default LandingPage;
