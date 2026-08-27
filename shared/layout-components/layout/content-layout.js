import React, { Fragment, useEffect, useState, useRef, useMemo } from "react";
import { Provider } from "react-redux";
import { useRouter } from "next/router";
import Header from "../header/header";
import Sidebar from "../sidebar/sidebar";
import Footer from "../footer/footer";
import Backtotop from "../backtotop/backtotop";
import store from "@/shared/redux/store";
import Switcher from "../switcher/switcher";
import { Tabs, Tab, Box, IconButton, Menu, MenuItem } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';

const TabPanel = (props) => {
    const { children, value, index, ...other } = props;

    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`tabpanel-${index}`}
            aria-labelledby={`tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={2} pt={0}>
                    <div>{children}</div>
                </Box>
            )}
        </div>
    );
};

const Contentlayout = ({ children }) => {
    const router = useRouter();
    const [tabs, setTabs] = useState([]);
    const [value, setValue] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    const [rightClickedTabIndex, setRightClickedTabIndex] = useState(null);
    const contentCache = useRef({}); // Cache to store tab contents
    const hasInitialized = useRef(false); // Prevent redundant re-initialization

    useEffect(() => {
        import("preline");
    }, []);

    const handleTabChange = (event, newValue) => {
        // console.log('handleTabChange', newValue);

        // Trigger router.push with the URL of the selected tab
        const selectedTab = tabs[newValue];
        if (selectedTab) {
            router.push(selectedTab.url);
        }
        // setValue(newValue);
    };

    const handleTabClose = (index) => {
        // setTabs((prevTabs) => prevTabs.filter((_, i) => i !== index));
        setTabs((prevTabs) => {
            const newTabs = prevTabs.filter((_, i) => i !== index);

            // Ensure we have at least one tab left before navigating
            if (newTabs.length > 0) {
                const newIndex = index === 0 ? 0 : index - 1;
                router.push(newTabs[newIndex].url);
            }

            return newTabs; // ✅ Return the new state
        });
        if (value >= index && value > 0) {
            setValue((prevValue) => prevValue - 1);
        }
    };

    const handleContextMenu = (event, index) => {
        event.preventDefault();
        setRightClickedTabIndex(index);
        setContextMenu(
            contextMenu === null
                ? { mouseX: event.clientX - 2, mouseY: event.clientY - 4 }
                : null,
        );
    };

    const handleCloseContextMenu = () => {
        setContextMenu(null);
    };

    const handleCloseAllOtherTabs = () => {
        setTabs((prevTabs) => prevTabs.filter((_, i) => i === rightClickedTabIndex));
        setValue(0);
        handleCloseContextMenu();
    };

    const handleRefreshTab = () => {
        const tab = tabs[rightClickedTabIndex];
        if (tab) {
            console.log('Refreshing:', tab);
            router.push(tab.url);
        }
        handleCloseContextMenu();
    };

    // useEffect(() => {
    //     const handleRouteChange = (url) => {
    //         const defaultTitle = process.env.COMPANY_TITLE; // Default title for new tabs
    //         const existingTabIndex = tabs.findIndex((tab) => tab.url === url);

    //         const updatedTitle = document.title && document.title !== process.env.COMPANY_TITLE ? document.title : defaultTitle;

    //         if (existingTabIndex !== -1) {
    //             // Switch to the existing tab
    //             setValue(existingTabIndex);
    //         } else {
    //             // Add a new tab
    //             setTabs((prevTabs) => [
    //                 ...prevTabs,
    //                 { url, title: updatedTitle, content: children },
    //             ]);
    //             setValue(tabs.length); // Set the active tab to the new one
    //         }
    //     };

    //     router.events.on("routeChangeComplete", handleRouteChange);

    //     return () => {
    //         router.events.off("routeChangeComplete", handleRouteChange);
    //     };
    // }, [children, router.events, tabs]);

    // Handle initial load (or refresh)
    useEffect(() => {
        if (!hasInitialized.current) {
            hasInitialized.current = true; // Prevent duplicate execution

            const initialUrl = `${router.pathname}/`;
            const initialTitle = document.title || process.env.COMPANY_TITLE;

            contentCache.current[initialUrl] = <>{children}</>; // Cache first tab's content

            setTabs([{ url: initialUrl, title: initialTitle }]);
            setValue(0);
        }
    }, []); // Runs only once on first render

    useEffect(() => {
        const handleRouteChange = (url) => {
            const defaultTitle = process.env.COMPANY_TITLE;
            const existingTabIndex = tabs.findIndex((tab) => tab.url === url);

            const updatedTitle = document.title && document.title !== process.env.COMPANY_TITLE ? document.title : defaultTitle;

            if (router.isReady) {
                if (existingTabIndex !== -1) {
                    // Switch to the existing tab
                    setTimeout(() => {
                        setValue(existingTabIndex);
                        console.log("contentCache.current", contentCache.current);
                    }, 0); // Small delay to ensure latest content
                } else {
                    // Store content in cache
                    contentCache.current[url] = <>{children}</>;
                    console.log("contentCache.current", contentCache.current);

                    // Add a new tab
                    setTabs((prevTabs) => [
                        ...prevTabs,
                        { url, title: updatedTitle },
                    ]);
                    setValue(tabs.length); // Set active tab to the new one
                }
            }
        };

        router.events.on("routeChangeComplete", handleRouteChange);
        return () => router.events.off("routeChangeComplete", handleRouteChange);
    }, [router.events, tabs, children]);

    const cachedTabs = useMemo(() => {
        return tabs.map((tab, index) => ({
            ...tab,
            content: contentCache.current[tab.url],
        }));
    }, [tabs]);

    useEffect(() => {
        if (typeof MutationObserver !== "undefined") {
            const titleElement = document.querySelector("title");

            if (titleElement) {
                const observer = new MutationObserver(() => {
                    const updatedTitle = document.title || process.env.COMPANY_TITLE;

                    setTabs((prevTabs) =>
                        prevTabs.map((tab) =>
                            tab.url === router.asPath &&
                                tab.title !== updatedTitle
                                ? { ...tab, title: updatedTitle }
                                : tab
                        )
                    );
                });

                observer.observe(titleElement, { childList: true });

                return () => observer.disconnect();
            }
        } else {
            // Fallback for environments without MutationObserver
            const intervalId = setInterval(() => {
                const updatedTitle = document.title || process.env.COMPANY_TITLE;

                setTabs((prevTabs) =>
                    prevTabs.map((tab) =>
                        tab.url === router.asPath &&
                            tab.title !== updatedTitle
                            ? { ...tab, title: updatedTitle }
                            : tab
                    )
                );
            }, 1000); // Check every second

            return () => clearInterval(intervalId);
        }
    }, [router.asPath]);

    useEffect(() => {
        if (router.isReady && tabs.length === 0) {
            const url = router.asPath;
            const defaultTitle = process.env.COMPANY_TITLE;
            const initialTitle = document.title && document.title !== process.env.COMPANY_TITLE ? document.title : defaultTitle;

            setTabs([{ url, title: initialTitle, content: children }]);
            setValue(0);

            setTimeout(() => {
                const updatedTitle = document.title || initialTitle;

                setTabs((prevTabs) =>
                    prevTabs.map((tab) =>
                        tab.url === url ? { ...tab, title: updatedTitle } : tab
                    )
                );
            }, 300);
        }
    }, [router.isReady, router.asPath, children, tabs]);

    return (
        <Fragment>
            <Provider store={store}>
                <Switcher />
                <div className="page">
                    <Sidebar />
                    <Header />
                    <div className="content">
                        <div className="main-content px-0">
                            <div
                                className="border-solid border-b-2 border-blue-400 pl-2 shadow-inner-lg"
                                style={{
                                    boxShadow: 'inset 0 -4px 8px 0 rgba(0, 0, 0, 0.2)',
                                    // position: 'sticky',
                                    top: 0,
                                    zIndex: 47, // Ensures the tabs stay on top of the content
                                    backgroundColor: '#F0ECE5', // Ensure the background color matches your design
                                    background: 'linear-gradient(to right, rgba(240, 236, 229, 0.2), rgba(240, 236, 229, 1) 2rem, #F0ECE5 2rem, #F0ECE5 100%)',
                                }}
                            >
                                <Tabs
                                    value={value}
                                    onChange={handleTabChange}
                                    aria-label="content tabs"
                                    variant="scrollable"
                                    scrollButtons="auto"
                                    indicatorColor="none"
                                    TabScrollButtonProps={{
                                        className: 'scroll-buttons' // Apply custom styles to scroll buttons
                                    }}
                                >
                                    {tabs.map((tab, index) => (
                                        <Tab
                                            key={tab.url}
                                            onContextMenu={(event) => handleContextMenu(event, index)}
                                            className={`min-w-32 ${value === index ? "bg-white" : "bg-zinc-100"}`}
                                            sx={{
                                                borderTopLeftRadius: '0.8rem',
                                                borderTopRightRadius: '0.8rem',
                                                marginTop: '0.5rem',
                                                marginX: '0.25rem',
                                                paddingY: '0.8rem',
                                                paddingX: '0.5rem',
                                                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                                                textTransform: 'none',
                                                maxWidth: '20%',
                                                minWidth: '15%',
                                                borderBottom: value === index ? '3px solid #2563eb' : 'none',
                                            }}
                                            label={
                                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                                    <span className="text-gray-600 text-sm font-bold">{tab.title}</span>
                                                    {/*  style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} */}
                                                    <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleTabClose(index); }}>
                                                        <CloseIcon fontSize="small" />
                                                    </IconButton>
                                                </div>
                                            }
                                        />
                                    ))}
                                </Tabs>
                                <Menu
                                    open={contextMenu !== null}
                                    onClose={handleCloseContextMenu}
                                    anchorReference="anchorPosition"
                                    anchorPosition={
                                        contextMenu !== null
                                            ? { top: contextMenu.mouseY, left: contextMenu.mouseX }
                                            : undefined
                                    }
                                >
                                    <MenuItem onClick={() => { handleTabClose(rightClickedTabIndex); handleCloseContextMenu(); }}>Close Tab</MenuItem>
                                    {/* <MenuItem onClick={handleRefreshTab}>Refresh Tab</MenuItem> */}
                                    <MenuItem onClick={handleCloseAllOtherTabs}>Close All Other Tabs</MenuItem>
                                </Menu>
                            </div>
                            {/* {tabs.map((tab, index) => ( */}
                            {/* <TabPanel className="py-0" key={tab.url} value={value} index={index}> */}
                            {/* {console.log("tab value: " + value)} 
                                    {console.log("tab index: " + index)} */}
                            {/* {value === index ? children : null} */}
                            {/* {tab.content} */}
                            {/* </TabPanel> */}
                            {/* ))} */}
                            <>
                                {/* {cachedTabs.map((tab, index) => (
                                    <TabPanel
                                        key={tab.url}
                                        style={{ display: value === index ? "block" : "none" }} // 🟢 Hide inactive tabs but keep them in the DOM
                                    >
                                        {tab.content}
                                    </TabPanel>
                                ))} */}
                                <TabPanel>
                                    {cachedTabs[value] && cachedTabs[value].content}
                                </TabPanel>
                            </>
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

export default Contentlayout;
