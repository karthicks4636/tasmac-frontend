// next.config.js
/**@type {import('next').NextConfig} */
const isProd = process.env.NODE_ENV === "production";
const nextConfig = {
  reactStrictMode: true,
  trailingSlash: true,
  swcMinify: true,
  images: {
    loader: "imgix",
    path: "/",
  },
  env: {
      //API_URL: "/dashboard-api/",
    API_URL: "https://dashboardapi-uat.tasmace2e.in",
    SELF_BASE_URL: "https://dashboard-uat.tasmace2e.in/",
    //API_URL:"https://tasmac-dashapi.propixtech.co/",// "https://tasmac-dashapi.propixtech.co/",
    // API_URL: "http://localhost:3032",
    COMPANY_NAME: "TASMAC",
    COMPANY_TITLE: "TASMAC",
    COMPANY_ADDRESS: "12 J N HEREDIA MARGBALLARD ESTATE MUMBAI MH IN 400001",
    COMPANY_PHONE: "123-456-7890",
    COMPANY_EMAIL: "tasmacrv2015@gmail.com",
    COMPANY_FAVICON_URL: "/assets/img/company-img/tasmac/favicon.ico",
    COMPANY_LOGO_URL: "/assets/img/company-img/tasmac/sidebar.png",
    COMPANY_LOGIN_URL: "/assets/img/company-img/tasmac/sidebar.png",
    COMPANY_LOGIN_IMAGE: "/assets/img/company-img/tasmac/sidebar.png",
    PRODUCT_TABLE: "product_master",
    PRODUCT_COLUMN: "ProductName",
    PLANT_TABLE: "plant_master",
    PLANT_COLUMN: "CompanyName",
    LINE_TABLE: "line_master",
    LINE_COLUMN: "lineName",
    SECRET: "Tasmac@123",
    COOKIE_URL: ".tasmace2e.in", // ".propixtech.co",
    LOGOUT_URL: "https://uat.tasmace2e.in/", // "https://qa.cpe.propixtech.co",
    HOME_URL: "https://cpe.tasmace2e.in/Home/LandingIndex", // "https://qa.cpe.propixtech.co/Home/LandingIndex",
    MAP_API_KEY: "AIzaSyDzdg6dy05XJj16fFaGozeK3e3sBaR1nCI",
    LANDING_IMAGE: "/assets/img/company-img/tasmac/bg.png",
    RV_IMAGE: "/assets/img/company-img/tasmac/rv-apk.png",
    DEPOT_IMAGE: "/assets/img/company-img/tasmac/depot-apk.png",
    SUPPLIER_IMAGE: "/assets/img/company-img/tasmac/supplier-apk.png",
  },
};
 
module.exports = nextConfig;
// next.config.js