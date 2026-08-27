import React, { Fragment, useEffect, useState } from "react";
import { connect } from "react-redux";
import { ThemeChanger } from "@/shared/redux/action";
import Modalsearch from "../modal-search/modalsearch";
import store from "@/shared/redux/store";
import Link from "next/link";
import SearchBox from "@/shared/globalSearch/searchBox";
import { basePath } from "@/next.config";
import PageHeader from "@/shared/layout-components/page-header/pageheader";
// import fetchGlobalCount from "@/shared/layout-components/header/globalCount";
// import { TotalUploadedCountComponent } from "./totalUploadedCount";
import axios from 'axios';
import styles from "@/styles/zoom.module.css";

const Header = ({ local_varaiable, ThemeChanger }) => {
  let [storedata, SetStoreData] = useState(local_varaiable);

  const [isClient, setIsClient] = useState(false);
  const [currentTime, setCurrentTime] = useState(
    new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  );

  useEffect(() => {
    const timerId = setInterval(() => {
      setCurrentTime(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }));
    }, 1000); // Update every second
    setIsClient(true);
    return () => clearInterval(timerId); // Cleanup the timer on component unmount
  }, []);

  //full screen

  function Fullscreen() {
    if (
      (document.fullScreenElement && document.fullScreenElement === null) ||
      (!document.mozFullScreen && !document.webkitIsFullScreen)
    ) {
      if (document.documentElement.requestFullScreen) {
        document.documentElement.requestFullScreen();
      } else if (document.documentElement.mozRequestFullScreen) {
        document.documentElement.mozRequestFullScreen();
      } else if (document.documentElement.webkitRequestFullScreen) {
        document.documentElement.webkitRequestFullScreen(
          Element.ALLOW_KEYBOARD_INPUT
        );
      }
    } else {
      if (document.cancelFullScreen) {
        document.cancelFullScreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.webkitCancelFullScreen) {
        document.webkitCancelFullScreen();
      }
    }
  }

  useEffect(() => {
    const handleResize = () => {
      const windowObject = window;
      if (windowObject.innerWidth <= 991) {
        ThemeChanger({ ...local_varaiable, "dataToggled": "close" })
      } else {
        ThemeChanger({ ...local_varaiable, "dataToggled": "" })
      }
    };
    handleResize(); // Check on component mount
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    SetStoreData(local_varaiable);
  }, [local_varaiable]);

  function menuClose() {
    const theme = store.getState();
    ThemeChanger({ ...theme, dataToggled: "close" });
  }

  const toggleSidebar = () => {
    const theme = store.getState();
    let sidemenuType = theme.dataNavLayout;
    if (window.innerWidth >= 992) {
      if (sidemenuType === "vertical") {
        let verticalStyle = theme.dataVerticalStyle;
        const navStyle = theme.dataNavStyle;
        switch (verticalStyle) {
          // closed
          case "closed":
            ThemeChanger({ ...theme, dataNavStyle: "" });
            if (theme.dataToggled === "close-menu-close") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "close-menu-close" });
            }
            break;
          // icon-overlay
          case "overlay":
            ThemeChanger({ ...theme, dataNavStyle: "" });
            if (theme.dataToggled === "icon-overlay-close") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              if (window.innerWidth >= 992) {
                ThemeChanger({ ...theme, dataToggled: "icon-overlay-close" });
              }
            }
            break;
          // icon-text
          case "icontext":
            ThemeChanger({ ...theme, dataNavStyle: "" });
            if (theme.dataToggled === "icon-text-close") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "icon-text-close" });
            }
            break;
          // doublemenu
          case "doublemenu":
            ThemeChanger({ ...theme, dataNavStyle: "" });
            if (theme.dataToggled === "double-menu-open") {
              ThemeChanger({ ...theme, dataToggled: "double-menu-close" });
            } else {
              let sidemenu = document.querySelector(".side-menu__item.active");
              if (sidemenu) {
                ThemeChanger({ ...theme, dataToggled: "double-menu-open" });
                if (sidemenu.nextElementSibling) {
                  sidemenu.nextElementSibling.classList.add(
                    "double-menu-active"
                  );
                } else {
                  ThemeChanger({ ...theme, dataToggled: "" });
                }
              }
            }

            // doublemenu(ThemeChanger);
            break;
          // detached
          case "detached":
            if (theme.dataToggled === "detached-close") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "detached-close" });
            }
            break;

          // default
          case "default":
            ThemeChanger({ ...theme, dataToggled: "" });
        }
        switch (navStyle) {
          case "menu-click":
            if (theme.dataToggled === "menu-click-closed") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "menu-click-closed" });
            }
            break;
          // icon-overlay
          case "menu-hover":
            if (theme.dataToggled === "menu-hover-closed") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "menu-hover-closed" });
            }
            break;
          case "icon-click":
            if (theme.dataToggled === "icon-click-closed") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "icon-click-closed" });
            }
            break;
          case "icon-hover":
            if (theme.dataToggled === "icon-hover-closed") {
              ThemeChanger({ ...theme, dataToggled: "" });
            } else {
              ThemeChanger({ ...theme, dataToggled: "icon-hover-closed" });
            }
            break;
        }
      }
    } else {
      const theme = store.getState();
      if (theme.dataToggled === "close") {
        ThemeChanger({ ...theme, dataToggled: "open" });
        setTimeout(() => {
          if (theme.dataToggled == "open") {
            document
              .querySelector("#responsive-overlay")
              .classList.add("active");
            document
              .querySelector("#responsive-overlay")
              .addEventListener("click", () => {
                document
                  .querySelector("#responsive-overlay")
                  .classList.remove("active");
                menuClose();
              });
          }
          window.addEventListener("resize", () => {
            if (window.screen.width >= 992) {
              document
                .querySelector("#responsive-overlay")
                .classList.remove("active");
            }
          });
        }, 100);
      } else {
        ThemeChanger({ ...theme, dataToggled: "close" });
      }
    }
  };
  //Dark Model
  const ToggleDark = () => {
    ThemeChanger({
      ...local_varaiable,
      class: local_varaiable.class == "dark" ? "light" : "dark",
      dataHeaderStyles:
        local_varaiable.dataHeaderStyles == "dark" ? "light" : "dark",
      dataMenuStyles:
        local_varaiable.dataNavLayout == "horizontal"
          ? local_varaiable.dataMenuStyles == "dark"
            ? "light"
            : "dark"
          : "dark",
    });
    const theme = store.getState();

    if (theme.class != "dark") {
      ThemeChanger({
        ...theme,
        bodyBg: "",
        darkBg: "",
        dataHeaderStyles: "",
      });
      // localStorage.setItem("Syntolighttheme", "light");
      localStorage.removeItem("Syntodarktheme");
      localStorage.removeItem("SyntoHeader");
      localStorage.removeItem("SyntoMenu");
    } else {
      localStorage.setItem("Syntodarktheme", "dark");
      localStorage.removeItem("Syntolighttheme");
    }
  };

  const cartProduct = [
    {
      id: 1,
      src: "/assets/img/ecommerce/products/1.png",
      name: "Black Heals For Women",
      newpr: "$699",
      oldpr: "$999",
    },
    {
      id: 2,
      src: "/assets/img/ecommerce/products/2.png",
      name: "Tshirt For Men",
      newpr: "$245",
      oldpr: "$599",
    },
    {
      id: 3,
      src: "/assets/img/ecommerce/products/9.png",
      name: "Travel Bag For Womens",
      newpr: "$299",
      oldpr: "$399",
    },
    {
      id: 4,
      src: "/assets/img/ecommerce/products/10.png",
      name: "Leather Wallet For girls",
      newpr: "$100",
      oldpr: "$150",
    },
  ];

  const [allData, setAllData] = useState(cartProduct);
  function handleRemove(id) {
    const newList = allData.filter((idx) => idx.id !== id);
    setAllData(newList);
  }

  const notificationdata = [
    {
      id: 1,
      src: "/assets/img/users/17.jpg",
      heading: "Elon Isk",
      class: "Hello there! how are you doing?...",
      data: "2 min",
    },
    {
      id: 2,
      src: "/assets/img/users/2.jpg",
      heading: "Shakira Sen",
      class: "I would like to discuss about that...",
      data: "09:43",
    },
    {
      id: 3,
      src: "/assets/img/users/21.jpg",
      heading: "Sebastain",
      class: "Shall we go to the cafe at downto...",
      data: "yesterday",
    },
    {
      id: 4,
      src: "/assets/img/users/11.jpg",
      heading: "Charlie Davieson",
      class: "Lorem ipsum dolor sit amet, cons...",
      data: "yesterday",
    },
  ];
  const [allData1, setAllData1] = useState(notificationdata);
  function handleRemove1(id) {
    const newList1 = allData1.filter((idx) => idx.id !== id);
    setAllData1(newList1);
  }

  useEffect(() => {
    const navbar = document.querySelector(".header");
    const navbar1 = document.querySelector(".app-sidebar");
    const sticky = navbar.clientHeight;
    // const sticky1 = navbar1.clientHeight;

    function stickyFn() {
      if (window.pageYOffset >= sticky) {
        navbar.classList.add("sticky-pin");
        navbar1.classList.add("sticky-pin");
      } else {
        navbar.classList.remove("sticky-pin");
        navbar1.classList.remove("sticky-pin");
      }
    }

    window.addEventListener("scroll", stickyFn);
    window.addEventListener("DOMContentLoaded", stickyFn);

    // Cleanup event listeners when the component unmounts
    return () => {
      window.removeEventListener("scroll", stickyFn);
      window.removeEventListener("DOMContentLoaded", stickyFn);
    };
  }, []);

  return (
    <Fragment>
      <header className={`${styles.header} header !h-auto custom-sticky !top-0 !w-full`}
      // style={{
      //   border: "none",
      //   boxShadow: "2px 2px 4px rgba(0, 0, 0, 0.15)"
      // }}
      >
        <nav className="main-header" aria-label="Global">
          <div className="header-content">
            <div className="header-left hover:bg-transparent">
              <div className="hover:bg-transparent">
                <button
                  type="button"
                  className="sidebar-toggle"
                  onClick={() => toggleSidebar()}
                >
                  {/* <span className="sr-only">Toggle Navigation</span> */}
                  <div className="text-white hover:bg-transparent">
                    <i className="ri-menu-fill"></i>
                  </div>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap overflow-hidden">
              <h1 className="box-title overflow-hidden select-none" style={{ color: "#ededed" }}>EXCISE and TASMAC Integrated Supply Chain Management System</h1>
            </div>

            <div className="header-right">
              <div className="responsive-headernav">
                <div className="header-nav-right">
                  {/* <div
                    className="header-theme-mode hidden sm:block"
                    onClick={() => ToggleDark()}
                  >
                    <Link
                      aria-label="anchor"
                      className="hs-dark-mode-active:hidden flex hs-dark-mode group flex-shrink-0 justify-center items-center gap-2 h-[2.375rem] w-[2.375rem] rounded-full font-medium bg-gray-100 hover:bg-gray-200 text-gray-500 align-middle focus:outline-none focus:ring-0 focus:ring-gray-400 focus:ring-offset-0 focus:ring-offset-white transition-all text-xs dark:bg-bgdark dark:hover:bg-black/20 dark:text-white/70 dark:hover:text-white dark:focus:ring-white/10 dark:focus:ring-offset-white/10"
                      href="#!"
                      data-hs-theme-click-value="dark"
                    >
                      <i className="ri-moon-line header-icon"></i>
                    </Link>
                    <Link
                      aria-label="anchor"
                      className="hs-dark-mode-active:flex hidden hs-dark-mode group flex-shrink-0 justify-center items-center gap-2 h-[2.375rem] w-[2.375rem] rounded-full font-medium bg-gray-100 hover:bg-gray-200 text-gray-500 align-middle focus:outline-none focus:ring-0 focus:ring-gray-400 focus:ring-offset-0 focus:ring-offset-white transition-all text-xs dark:bg-bgdark dark:hover:bg-black/20 dark:text-white/70 dark:hover:text-white dark:focus:ring-white/10 dark:focus:ring-offset-white/10"
                      href="#!"
                      data-hs-theme-click-value="light"
                    >
                      <i className="ri-sun-line header-icon"></i>
                    </Link>
                  </div> */}
                  <div className="box-title wrap-text select-none" style={{ color: "#ededed" }}>
                    {isClient ? currentTime : null}
                  </div>
                  <div className="text-gray-800">
                    <SearchBox />
                  </div>
                  <div
                    className="header-fullscreen hidden lg:block"
                    onClick={() => Fullscreen()}
                  >
                    <Link
                      aria-label="anchor"
                      href="#!"
                      className="inline-flex flex-shrink-0 justify-center items-center gap-2 h-[2.375rem] w-[2.375rem] rounded-full font-medium bg-gray-100 hover:bg-gray-200 text-gray-500 align-middle focus:outline-none focus:ring-0 focus:ring-gray-400 focus:ring-offset-0 focus:ring-offset-white transition-all text-xs dark:bg-bgdark dark:hover:bg-black/20 dark:text-white/70 dark:hover:text-white dark:focus:ring-white/10 dark:focus:ring-offset-white/10"
                    >
                      <i className="ri-fullscreen-line header-icon full-screen-open"></i>
                      <i className="ri-fullscreen-line header-icon fullscreen-exit-line hidden"></i>
                    </Link>
                  </div>

                  {/* <div className="switcher-icon">
                    <button
                      aria-label="button"
                      type="button"
                      className="hs-dropdown-toggle inline-flex flex-shrink-0 justify-center items-center gap-2 h-[2.375rem] w-[2.375rem] rounded-full font-medium bg-gray-100 hover:bg-gray-200 text-gray-500 align-middle focus:outline-none focus-visible:outline-none focus:ring-0 focus:ring-gray-400 focus:ring-offset-0 focus:ring-offset-white transition-all text-xs dark:bg-bgdark dark:hover:bg-black/20 dark:text-white/70 dark:hover:text-white dark:focus:ring-white/10 dark:focus:ring-offset-white/10"
                      data-hs-overlay="#hs-overlay-switcher"
                    >
                      <i className="ri-settings-5-line header-icon animate-spin"></i>
                    </button>
                  </div> */}
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>
      <Modalsearch />
    </Fragment>
  );
};

const mapStateToProps = (state) => ({
  local_varaiable: state,
});
export default connect(mapStateToProps, { ThemeChanger })(Header);
