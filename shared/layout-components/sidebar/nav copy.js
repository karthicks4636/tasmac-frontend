import React from "react";

const Dashboardsvg = <i className="ri-home-8-line side-menu__icon"></i>;

const MapsSvg = <i className="ri-map-pin-user-line side-menu__icon"></i>;

const ChartsSvg = <i className="ri-pie-chart-2-line side-menu__icon"></i>;

const PagesSvg = <i className="ri-book-open-line side-menu__icon"></i>;

const AuthenticationSvg = (
  <i className="ri-settings-5-line header-icon animate-spin"></i>
);

export const MenuItems = [
  {
    id: 1,
    menutitle: "MAIN",
    Items: [
      {
        id: 2,
        path: "/components/dashboards/productionDashboard",
        icon: Dashboardsvg,
        title: "Dashboard",
        type: "link",
        active: false,
        selected: false,
        // children: [
        //   {
        //     id: 3,
        //     path: "/components/dashboards/productionDashboard",
        //     type: "link",
        //     active: false,
        //     selected: false,
        //     title: "Production Dashboard",
        //   },
        // {
        //   id: 376,
        //   path: "/components/dashboards/batchDashboard",
        //   type: "link",
        //   active: false,
        //   selected: false,
        //   title: "Batch Dashboard",
        // },
        // {
        //   id: 4,
        //   path: "/components/pages/runtimeBatchReport/runtimeBatchReport",
        //   type: "link",
        //   active: false,
        //   selected: false,
        //   title: "Line-Running Report",
        // },
        // ],
      },
      {
        id: 1001,
        icon: PagesSvg,
        path: "/components/pages/productionReportDateWise/productionReport",
        type: "link",
        active: false,
        selected: false,
        title: "Production Report",
      },
      // {
      //   id: 1001,
      //   icon: PagesSvg,
      //   path: "/components/pages/batchReport/productionReport",
      //   type: "link",
      //   active: false,
      //   selected: false,
      //   title: "Batch Report",
      // },
    ],
  },

  {
    menutitle: "CHARTS",
    Items: [
      {
        id: 82,
        icon: ChartsSvg,
        title: "Charts",
        type: "sub",
        active: false,
        selected: false,
        children: [
          {
            id: 86,
            path: "/components/charts/productionWiseUploadedCount",
            type: "link",
            active: false,
            selected: false,
            title: "Product Wise Uploaded Count",
          },
          {
            id: 87,
            path: "/components/charts/productWiseMonthlyUploaded",
            type: "link",
            active: false,
            selected: false,
            title: "Product Wise Monthly Uploaded",
          },
          {
            id: 88,
            path: "/components/charts/monthWiseUploadedData",
            type: "link",
            active: false,
            selected: false,
            title: "Month Wise Uploaded Data",
          },
          {
            id: 89,
            path: "/components/charts/batchWiseProductionData",
            type: "link",
            active: false,
            selected: false,
            title: "Batch Wise Production Data",
          },
          {
            id: 90,
            path: "/components/charts/productCategoryInsights",
            type: "link",
            active: false,
            selected: false,
            title: "Product Category Insights",
          },

          {
            id: 91,
            path: "/components/charts/companyAndProductHierarchy",
            type: "link",
            active: false,
            selected: false,
            title: "Company And Product Hierarchy",
          },
          {
            id: 93,
            path: "/components/charts/locationWiseUploadedProducts",
            type: "link",
            active: false,
            selected: false,
            title: "Location Wise Uploaded Products",
          },
          {
            id: 94,
            path: "/components/charts/companyProductProductionMapping",
            type: "link",
            active: false,
            selected: false,
            title: "Company Production Distribution",
          },
          ,
          {
            id: 9409,
            path: "/components/charts/companyWiseMonthlyUploaded",
            type: "link",
            active: false,
            selected: false,
            title: "Company Wise Monthly Uploaded",
          },
          {
            id: 83,
            path: "/components/charts/batchAcceptReject",
            type: "link",
            active: false,
            selected: false,
            title: "Batch-Accept/Reject",
          },
        ],
      },
      // {
      //   id: 78,
      //   icon: MapsSvg,
      //   title: "Maps",
      //   type: "link",
      //   active: false,
      //   selected: false,
      //   path: "/components/maps/simple-maps",
      // },
    ],
  },
  {
    menutitle: "ADMIN",
    Items: [
      {
        id: 128,
        icon: AuthenticationSvg,
        title: "Settings",
        type: "sub",
        active: false,
        selected: false,
        children:
          [{
            id: 145,
            type: "link",
            active: false,
            selected: false,
            title: "Change Password",
            path: "/components/authentication/change-password/changePassword",
          }]

      },
      {
        id: 129,
        type: "link",
        active: false,
        selected: false,
        title: "Logout",
        path: "/",
      },
    ],
  },
];
export default MenuItems;
