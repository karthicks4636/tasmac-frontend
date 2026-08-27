import React, { Fragment, useState, useEffect } from "react";
import { connect } from "react-redux";
import MenuItems from "./nav";
import { ThemeChanger } from "../../redux/action";
import { useRouter } from "next/router";
import Link from "next/link";
import { basePath } from "@/next.config";
import store from "@/shared/redux/store";
import fetchMenu from "./fetchMenu";
import { useDispatch, useSelector, shallowEqual } from 'react-redux';
import { updateFilters } from "@/shared/redux/action";

let history = [];

const Sidebar = ({ local_varaiable, ThemeChanger }) => {
  let location = useRouter();
  
  const dispatch = useDispatch();
  // const filters = useSelector((state) => state);
  const [menuitems, setMenuitems] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  // const {
  //     reduxRoleId,
  //     reduxRoleName
  // } = filters;
  useEffect(() => {
    const fetchData = async () => {
      try {
        const roleId = localStorage.getItem('roleId');
        const roleName = localStorage.getItem('roleName');
        // if (reduxRoleId == roleId) {
        //   dispatch(updateFilters({reduxRoleId:roleId}));
        // }
        if (roleName) {
          const menu = await fetchMenu("GetDashboardMenuItemsByRole",roleName);
          console.log("sidebar data", menu);
          setMenuitems(menu[0]);
          setCurrentUser(roleName);
        } else {
          window.location.href = "/";
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, [currentUser]);
  const handleLogout = () => {
    localStorage.removeItem('roleId','roleName');
  };
  useEffect(() => {
    history.push(location.pathname); // add  history to history  stack for current location.pathname to prevent multiple history calls innerWidth  and innerWidth  calls from  multiple users. This is important because the history stack is not always empty when the user clicks  the history
    if (history.length > 2) {
      history.shift();
    }
    if (history[0] !== history[1]) {
      setSidemenu();
    }
    let mainContent = document.querySelector(".main-content");
    mainContent.addEventListener("click", mainContentClickFn);
    return () => {
      mainContent?.removeEventListener("click", mainContentClickFn);
    };
  }, [location, , setSidemenu]);

  useEffect(() => {
    if (
      local_varaiable.dataNavLayout == "horizontal" &&
      window.innerWidth >= 992
    ) {
      clearMenuActive();
    }
  }, []);

  //  In Horizontal When we click the body it should we Closed
  function mainContentClickFn() {
    if (
      local_varaiable.dataNavLayout === "horizontal" &&
      window.innerWidth >= 992
    ) {
      clearMenuActive();
    }
  }
  function setSidemenu(list) {
    let dd = list ? list.path + "" : location.pathname;
    if (menuitems) {
      menuitems.filter((mainlevel) => {
        if (mainlevel.Items) {
          mainlevel.Items.filter((items) => {
            items.active = false;
            items.selected = false;

            if (dd === "") {
              dd = "/dashboards/sales/";
            }
            if (dd === items.path + "") {
              items.active = true;
              items.selected = true;
            }
            if (items.children) {
              items.children.filter((submenu) => {
                submenu.active = false;
                submenu.selected = false;
                if (dd === submenu.path + "") {
                  items.active = true;
                  items.selected = true;
                  submenu.active = true;
                  submenu.selected = true;
                }
                if (submenu.children) {
                  submenu.children.filter((submenu1) => {
                    submenu1.active = false;
                    submenu1.selected = false;
                    if (dd === submenu1.path + "") {
                      items.active = true;
                      items.selected = true;
                      submenu.active = true;
                      submenu.selected = true;
                      submenu1.active = true;
                      submenu1.selected = true;
                    }
                    return submenu1;
                  });
                }
                return submenu;
              });
            }
            return items;
          });
        }
        setMenuitems((arr) => [...arr]);
        return mainlevel;
      });
    }

    if (localStorage.getItem("Syntoverticalstyles") == "icontext") {
      // ThemeChanger({ ...local_varaiable, "iconText": "open" })
    }
    if (local_varaiable.dataToggled == "doublemenu") {
      ThemeChanger({ ...local_varaiable, dataToggled: "double-menu-open" });
    }
  }
  function toggleSidemenu(item) {
    {
      // To show/hide the menu
      if (!item.active) {
        menuitems.filter((mainlevel) => {
          if (mainlevel.Items) {
            mainlevel.Items.filter((sublevel) => {
              sublevel.active = false;
              if (item === sublevel) {
                sublevel.active = true;
              }
              if (sublevel.children) {
                sublevel.children.filter((sublevel1) => {
                  sublevel1.active = false;
                  if (item === sublevel1) {
                    sublevel.active = true;
                    sublevel1.active = true;
                  }
                  if (sublevel1.children) {
                    sublevel1.children.filter((sublevel2) => {
                      sublevel2.active = false;
                      if (item === sublevel2) {
                        sublevel.active = true;
                        sublevel1.active = true;
                        sublevel2.active = true;
                      }
                      if (sublevel2.children) {
                        sublevel2.children.filter((sublevel3) => {
                          sublevel3.active = false;
                          if (item === sublevel3) {
                            sublevel.active = true;
                            sublevel1.active = true;
                            sublevel2.active = true;
                            sublevel3.active = true;
                          }
                          return sublevel2;
                        });
                      }
                      return sublevel2;
                    });
                  }
                  return sublevel1;
                });
              }
              return sublevel;
            });
          }
          return mainlevel;
        });
      } else {
        item.active = !item.active;
      }
    }

    setMenuitems((arr) => [...arr]);
  }
  function clearMenuActive() {
    MenuItems.filter((mainlevel) => {
      if (mainlevel.Items) {
        mainlevel.Items.filter((sublevel) => {
          sublevel.active = false;
          if (sublevel.children) {
            sublevel.children.filter((sublevel1) => {
              sublevel1.active = false;
              if (sublevel1.children) {
                sublevel1.children.filter((sublevel2) => {
                  sublevel2.active = false;
                  return sublevel2;
                });
              }
              return sublevel1;
            });
          }
          return sublevel;
        });
      }
      return mainlevel;
    });
    setMenuitems((arr) => [...arr]);
  }
  function Onhover() {
    const theme = store.getState();
    if (
      (theme.dataToggled == "icon-overlay-close" ||
        theme.dataVerticalStyle == "detached") &&
      theme.iconOverlay != "open"
    ) {
      ThemeChanger({ ...theme, iconOverlay: "open" });
    }
  }
  function Outhover() {
    const theme = store.getState();
    if (
      (theme.dataToggled == "icon-overlay-close" ||
        theme.dataVerticalStyle == "detached") &&
      theme.iconOverlay == "open"
    ) {
      ThemeChanger({ ...theme, iconOverlay: "" });
    }
  }
  function Clickhandelar() {
    if (localStorage.getItem("Syntoverticalstyles") == "icontext") {
      ThemeChanger({ ...local_varaiable, iconText: "open" });
    }
    if (local_varaiable.dataVerticalStyle == "doublemenu") {
      ThemeChanger({
        ...local_varaiable,
        dataToggled:
          local_varaiable.dataToggled == "double-menu-open"
            ? ""
            : "double-menu-open",
      });
    }
  }

  let MenuOpen = () => {
    let MainContent = document.querySelector(".main-content");
    if (
      local_varaiable.dataVerticalStyle == "icontext" &&
      local_varaiable.iconText != "open"
    ) {
      const theme = store.getState();
      ThemeChanger({ ...theme, iconText: "open" });
      MainContent?.addEventListener("click", (_event) => {
        const theme = store.getState();
        ThemeChanger({ ...theme, iconText: "" });
      });
    }
    const theme = store.getState();
    if (
      localStorage.Syntoverticalstyles == "doublemenu" &&
      theme.dataToggled != "double-menu-open"
    ) {
      const theme = store.getState();
      ThemeChanger({ ...theme, dataToggled: "double-menu-open" });
    }

    if (
      localStorage.Syntoverticalstyles == "doublemenu" &&
      theme.dataToggled != "double-menu-open"
    ) {
      const theme = store.getState();
      ThemeChanger({ ...theme, dataToggled: "double-menu-open" });
    }
  };
  function menuClose() {
    const theme = store.getState();
    ThemeChanger({ ...theme, dataToggled: "close" });
    document.querySelector("#responsive-overlay").classList.remove("active");
  }

  useEffect(() => {
    let mainContent = document.querySelector(".main-content");
    if (window.innerWidth <= 992) {
      mainContent.addEventListener("click", menuClose);
    } else {
      mainContent?.removeEventListener("click", menuClose);
    }
    window.addEventListener("resize", () => {
      let mainContent = document.querySelector(".main-content");
      setTimeout(() => {
        if (window.innerWidth <= 992) {
          mainContent?.addEventListener("click", menuClose);
        } else {
          mainContent?.removeEventListener("click", menuClose);
        }
      }, 100);
    });
  }, []);
  function switcherArrowFn() {
    function slideClick() {
      const slide = document.querySelectorAll(".slide");
      const slideMenu = document.querySelectorAll(".slide-menu");
      slide.forEach((element) => {
        if (element.classList.contains("is-expanded") == true) {
          element.classList.remove("is-expanded");
        }
      });
      slideMenu.forEach((element) => {
        if (element.classList.contains("open") == true) {
          element.classList.remove("open");
          element.style.display = "none";
        }
      });
    }

    slideClick();
  }
  let slideRight = () => {
    let menuNav = document.querySelector(".main-menu");
    let mainContainer1 = document.querySelector(".main-sidebar");
    if (menuNav && mainContainer1) {
      const isRTL =
        document.querySelector("html")?.getAttribute("dir") === "rtl";
      const menuNavStyle = getComputedStyle(menuNav);
      let marginLeftValue = Math.ceil(
        Number(menuNavStyle.marginLeft.split("px")[0])
      );
      let marginRightValue = Math.ceil(
        Number(menuNavStyle.marginRight.split("px")[0])
      );
      let check = menuNav.scrollWidth - mainContainer1.offsetWidth;
      let mainContainer1Width = mainContainer1.offsetWidth;

      if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
        if (!isRTL) {
          if (Math.abs(check) > Math.abs(marginLeftValue)) {
            menuNav.style.marginRight = "0px";
            if (
              !(
                Math.abs(check) >
                Math.abs(marginLeftValue) + mainContainer1Width
              )
            ) {
              mainContainer1Width = Math.abs(check) - Math.abs(marginLeftValue);
              document.querySelector("#slide-right")?.classList.add("hidden");
            }
            menuNav.style.marginLeft =
              Number(menuNav.style.marginLeft.split("px")[0]) -
              Math.abs(mainContainer1Width) +
              "px";
            document.querySelector("#slide-right")?.classList.remove("hidden");
          }
        } else {
          if (Math.abs(check) > Math.abs(marginRightValue)) {
            menuNav.style.marginLeft = "0px";
            if (
              !(
                Math.abs(check) >
                Math.abs(marginRightValue) + mainContainer1Width
              )
            ) {
              mainContainer1Width =
                Math.abs(check) - Math.abs(marginRightValue);
              document.querySelector("#slide-right")?.classList.add("hidden");
            }
            menuNav.style.marginRight =
              Number(menuNav.style.marginRight.split("px")[0]) -
              Math.abs(mainContainer1Width) +
              "px";
            document.querySelector("#slide-left")?.classList.remove("hidden");
          }
        }
      }
      let element = document.querySelector(".main-menu > .slide.open");
      let element1 = document.querySelector(".main-menu > .slide.open > ul");
      if (element) {
        element.classList.remove("active");
      }
      if (element1) {
        element1.style.display = "none";
      }
    }

    switcherArrowFn();
  };

  let slideLeft = () => {
    let menuNav = document.querySelector(".main-menu");
    let mainContainer1 = document.querySelector(".main-sidebar");
    if (menuNav && mainContainer1) {
      let marginLeftValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginLeft.split("px")[0])
      );
      let marginRightValue = Math.ceil(
        Number(window.getComputedStyle(menuNav).marginRight.split("px")[0])
      );
      let check = menuNav.scrollWidth - mainContainer1.offsetWidth;
      let mainContainer1Width = mainContainer1.offsetWidth;
      if (menuNav.scrollWidth > mainContainer1.offsetWidth) {
        if (!(document.querySelector("html")?.getAttribute("dir") === "rtl")) {
          if (Math.abs(check) <= Math.abs(marginLeftValue)) {
            menuNav.style.marginLeft = "0px";
          }
        } else {
          if (Math.abs(check) > Math.abs(marginRightValue)) {
            menuNav.style.marginLeft = 0;
            if (
              !(
                Math.abs(check) >
                Math.abs(marginRightValue) + mainContainer1Width
              )
            ) {
              mainContainer1Width =
                Math.abs(check) - Math.abs(marginRightValue);
              document.querySelector("#slide-right")?.classList.add("hidden");
            }
            menuNav.style.marginRight =
              Number(menuNav.style.marginRight.split("px")[0]) -
              Math.abs(mainContainer1Width) +
              "px";
            document.querySelector("#slide-left")?.classList.remove("hidden");
          }
        }
      }
      let element = document.querySelector(".main-menu > .slide.open");
      let element1 = document.querySelector(".main-menu > .slide.open >ul");
      if (element) {
        element.classList.remove("active");
      }
      if (element1) {
        element1.style.display = "none";
      }
    }

    switcherArrowFn();
  };

  return (
    <Fragment>
      <div></div>
      <aside
        className="app-sidebar"
        id="sidebar"
        onMouseOver={() => Onhover()}
        onMouseLeave={() => Outhover()}
        style={{
          border: "none", // card box like sidebar
          boxShadow: "6px 6px 12px rgba(0, 0, 0, 0.2), -1px -1px 12px rgba(0, 0, 0, 0.2)", // card box like sidebar
          borderRadius: '10px', // card box like sidebar
          background: "rgba(255, 255, 255, 0.7)", // card box like sidebar
          backdropFilter: "blur(8px)", // card box like sidebar
        }}
      >
        <div
          className="main-sidebar-header"
          style={{
            padding: 0,
            marginTop: 0,
            overflowWrap: "break-word",
            alignItems: "center",
            overflow: "clip",
            display: "flex",
            flex: 1,
            boxShadow: '6px 0 2px -4px rgba(0, 0, 0, 0.1)', // card box like sidebar
            borderRadius: '10px 10px 0 0', // card box like sidebar
            // background: "white", // card box like sidebar
          }}
        >
          <Link href={"/"} className="header-logo">
            <img
              src={process.env.COMPANY_LOGO_URL}
              alt="logo"
              className="main-logo desktop-logo"
              style={{ transform: "scale(0.5)", borderRadius: 5 }}
            />
            <img
              src={process.env.COMPANY_LOGO_URL}
              alt="logo"
              className="main-logo toggle-logo"
              style={{ transform: "scale(0.5)" }}
            />

            <img
              src={process.env.COMPANY_LOGO_URL}
              alt="logo"
              className="main-logo desktop-dark p-0 mt-0"
              style={{ transform: "scale(0.5)" }}
            />
            <img
              src={process.env.COMPANY_LOGO_URL}
              alt="logo"
              className="main-logo toggle-dark"
              style={{ transform: "scale(0.5)" }}
            />
          </Link>
        </div>

        <div className="main-sidebar " id="sidebar-scroll">
          <nav className="main-menu-container nav nav-pills flex-column sub-open">
            <div
              className="slide-left"
              id="slide-left"
              onClick={() => {
                slideLeft();
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="#7b8191"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path d="M13.293 6.293 7.586 12l5.707 5.707 1.414-1.414L10.414 12l4.293-4.293z"></path>
              </svg>
            </div>
            <ul className="main-menu flex flex-wrap">
            <li className="side-menu__item text-gray-400 hover:text-gray-800 font-bold items-center">
              {/*  // card box like sidebar */}
              <i className="ri-home-8-line side-menu__icon"></i>
              <span className="side-menu__label">
                {`Hi ${currentUser} !`}
              </span>
            </li>
              {Array.isArray(menuitems) && menuitems.map((firstlayer) => (
                <React.Fragment key={Math.random()}>
                  {firstlayer.menutitle ? (
                    <li className="slide__category">{firstlayer.menutitle}</li>
                  ) : (
                    ""
                  )}
                  {firstlayer.Items.map((secondlayer) =>
                    secondlayer.type === "link" ? (
                      <li
                        className={`slide ${
                          secondlayer.active ? "active" : ""
                        }`}
                        key={Math.random()}
                      >
                        <Link
                          onClick={(event) => {
                            setSidemenu(secondlayer);
                          }}
                          href={secondlayer.path + "/"}
                          className={`side-menu__item ${
                            secondlayer.selected ? "active" : ""
                          }`}
                        >
                          {/* {secondlayer.icon} */}
                                    {/* <div dangerouslySetInnerHTML={{ __html: secondlayer.icon }} /> */}
                                    {" "}
                          <span className="side-menu__label">
                            {secondlayer.title}
                          </span>
                        </Link>
                      </li>
                    ) : secondlayer.type === "sub" ? (
                      <li
                        className={`slide has-sub border-b-2 border-gray-200  ${
                          secondlayer.active ? "open" : ""
                        }`}
                        key={Math.random()}
                        onClick={() => MenuOpen()}
                      >
                        <a
                          href="#!"
                          className={`side-menu__item ${
                            secondlayer.selected ? "active" : ""
                          }`}
                          onClick={(event) => {
                            event.preventDefault();
                            toggleSidemenu(secondlayer);
                          }}
                        >
                          {/* {secondlayer.icon} */}
                        <i className={`${secondlayer.icon}`}></i>
                          <span className="side-menu__label overflow-hidden">
                            {secondlayer.title}
                          </span>
                          <i className="ri ri-arrow-right-s-line side-menu__angle"></i>
                        </a>
                        <ul
                          className={`slide-menu child1 ${
                            secondlayer.active ? "!block" : ""
                          }`}
                        >
                          <li className="slide side-menu__label1">
                            <a href="">{secondlayer.title}</a>
                          </li>
                          {secondlayer.children.map((thirdlayer) => (
                            <React.Fragment key={Math.random()}>
                              {thirdlayer.type === "link" ? (
                                <li
                                  className={`slide ${
                                    thirdlayer.active ? "active" : ""
                                  }`}
                                >
                                  <Link
                                    onClick={(event) => {
                                      setSidemenu(thirdlayer);
                                    }}
                                    href={thirdlayer.path + ""}
                                    className={`side-menu__item ${
                                      thirdlayer.selected ? "active" : ""
                                    }`}
                                  >
                                    {/* {thirdlayer.icon} */}
                                    <div dangerouslySetInnerHTML={{ __html: thirdlayer.icon }} />
                                    {thirdlayer.title}
                                  </Link>
                                </li>
                              ) : thirdlayer.type === "sub" ? (
                                <li
                                  className={`slide has-sub ${
                                    secondlayer.active ? "open" : ""
                                  }`}
                                >
                                  <a
                                    href="#!"
                                    className={`side-menu__item ${
                                      thirdlayer.selected ? "active" : ""
                                    }`}
                                    onClick={(evnt) => {
                                      evnt.preventDefault();
                                      toggleSidemenu(thirdlayer);
                                      Clickhandelar();
                                    }}
                                  >
                                    {/* {thirdlayer.icon} */}
                                    <div dangerouslySetInnerHTML={{ __html: thirdlayer.icon }} />
                                    {" "}
                                    <span className="">{thirdlayer.title}</span>
                                    <i className="ri ri-arrow-right-s-line side-menu__angle"></i>
                                  </a>
                                  <ul
                                    className={`slide-menu child2 ${
                                      thirdlayer.active ? "!block" : ""
                                    }`}
                                  >
                                    {thirdlayer.children.map((fourthlayer) => (
                                      <React.Fragment key={Math.random()}>
                                        {fourthlayer.type === "link" ? (
                                          <li
                                            className={`slide ${
                                              fourthlayer.active ? "active" : ""
                                            }`}
                                          >
                                            <Link
                                              onClick={(event) => {
                                                setSidemenu(fourthlayer);
                                              }}
                                              href={fourthlayer.path + ""}
                                              className={`side-menu__item ${
                                                fourthlayer.selected
                                                  ? "active"
                                                  : ""
                                              }`}
                                            >
                                              {/* {fourthlayer.icon} */}
                                    <div dangerouslySetInnerHTML={{ __html: fourthlayer.icon }} />
                                              {fourthlayer.title}
                                            </Link>
                                          </li>
                                        ) : fourthlayer.type === "sub" ? (
                                          <li
                                            className={`slide has-sub ${
                                              fourthlayer.active ? "open" : ""
                                            }`}
                                          >
                                            <a
                                              href="#!"
                                              className="side-menu__item"
                                              onClick={(evnt) => {
                                                evnt.preventDefault();
                                                toggleSidemenu(fourthlayer);
                                              }}
                                            >
                                              {/* {fourthlayer.icon} */}
                                    <div dangerouslySetInnerHTML={{ __html: fourthlayer.icon }} />
                                    {" "}
                                              <span className="">
                                                {fourthlayer.title}
                                              </span>
                                              <i className="ri ri-arrow-right-s-line side-menu__angle"></i>
                                            </a>

                                            <ul
                                              className={`slide-menu child3 ${
                                                fourthlayer.active
                                                  ? "!block"
                                                  : ""
                                              }`}
                                            >
                                              {fourthlayer.children.map(
                                                (fivthlayer) => (
                                                  <React.Fragment
                                                    key={Math.random()}
                                                  >
                                                    {fivthlayer.type ===
                                                    "link" ? (
                                                      <li className="slide">
                                                        <Link
                                                          href={
                                                            fourthlayer.path +
                                                            ""
                                                          }
                                                          className="side-menu__item"
                                                        >
                                                          {/* {fivthlayer.icon} */}
                                    <div dangerouslySetInnerHTML={{ __html: fivthlayer.icon }} />
                                    {" "}
                                                          {fivthlayer.title}
                                                        </Link>
                                                      </li>
                                                    ) : (
                                                      <a
                                                        href="#!"
                                                        className="side-menu__item"
                                                        onClick={(evnt) => {
                                                          evnt.preventDefault();
                                                          toggleSidemenu(
                                                            fivthlayer
                                                          );
                                                        }}
                                                      >
                                                        {fivthlayer.icon}{" "}
                                                        <span className="">
                                                          {fivthlayer.title}
                                                        </span>
                                                        <i className="ri ri-arrow-right-s-line side-menu__angle"></i>
                                                      </a>
                                                    )}
                                                  </React.Fragment>
                                                )
                                              )}
                                            </ul>
                                          </li>
                                        ) : (
                                          ""
                                        )}
                                      </React.Fragment>
                                    ))}
                                  </ul>
                                </li>
                              ) : (
                                ""
                              )}
                            </React.Fragment>
                          ))}
                        </ul>
                      </li>
                    ) : (
                      ""
                    )
                  )}
                </React.Fragment>
              ))}
              <Link href={"https://qa.cpe.propixtech.com/"}>
              <li className="side-menu__item text-gray-400 hover:text-gray-800 font-bold mb-4 mt-4 sm:mb-2 sm:mt-2 md:mb-4 md:mt-4" onClick={handleLogout}>
                <i className="ri-logout-box-line side-menu__icon"></i>
                <span className="side-menu__label">
                  {`Logout`}
                </span>
              </li>
              </Link>
            </ul>
            <div
              className="slide-right"
              onClick={() => {
                slideRight();
              }}
              id="slide-right"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                fill="#7b8191"
                width="24"
                height="24"
                viewBox="0 0 24 24"
              >
                <path d="M10.707 17.707 16.414 12l-5.707-5.707-1.414 1.414L13.586 12l-4.293 4.293z"></path>
              </svg>
            </div>
          </nav>
        </div>
      </aside>
    </Fragment>
  );
};

const mapStateToProps = (state) => ({
  local_varaiable: state,
});

export default connect(mapStateToProps, { ThemeChanger })(Sidebar);
