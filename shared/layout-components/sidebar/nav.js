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
      "id": 4,
      // "menutitle": "CPE Module",
      "Items": [
          {
              "id": 2,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "CPE Module",
              "children": [
                  {
                      "id": 4,
                      "path": "/components/charts/tasmacCharts/cpe_module/dispatch_report/dispatch_report",
                      "type": "link",
                      "title": "Dispatch Report",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 19,
                      "path": "/components/charts/tasmacCharts/cpe_module/mapping_of_cases_with_indent_no_and_transport_permit_no/mapping_of_cases_with_indent_no_and_transport_permit_no",
                      "type": "link",
                      "title": "Mapping of Cases with Indent No. and Transport Permit No.",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 6,
                      "path": "/components/charts/tasmacCharts/cpe_module/profit_margin_report/profit_margin_report",
                      "type": "link",
                      "title": "Profit Margin Report",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 16,
                      "path": "/components/charts/tasmacCharts/cpe_module/bottle_excise_label_number_of_damaged_bottles_not_available_for_future_use/bottle_excise_label_number_of_damaged_bottles_not_available_for_future_use",
                      "type": "link",
                      "title": "Bottle Excise Label Number of Damaged bottles not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 7,
                      "path": "/components/charts/tasmacCharts/cpe_module/daily_stock_report/daily_stock_report",
                      "type": "link",
                      "title": "Daily Stock Report",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 3,
                      "path": "/components/charts/tasmacCharts/cpe_module/main_label_orders/main_label_orders",
                      "type": "link",
                      "title": "Main label Orders",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 14,
                      "path": "/components/charts/tasmacCharts/cpe_module/no_of_good_condition_damaged_repacked_and_repackaged_cases/no_of_good_condition_damaged_repacked_and_repackaged_cases",
                      "type": "link",
                      "title": "No. of Good Condition, Damaged, Repacked and Repackaged Cases",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 15,
                      "path": "/components/charts/tasmacCharts/cpe_module/case_number_of_damaged_case_not_available_for_future_use/case_number_of_damaged_case_not_available_for_future_use",
                      "type": "link",
                      "title": "Case Number of Damaged Case not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 1,
                      "path": "/components/charts/tasmacCharts/cpe_module/indent_request/indent_request",
                      "type": "link",
                      "title": "Indent Request",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 11,
                      "path": "/components/charts/tasmacCharts/cpe_module/no_of_excise_labels_used_unused/no_of_excise_labels_used_unused",
                      "type": "link",
                      "title": "No of Excise Labels Used/Unused",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 17,
                      "path": "/components/charts/tasmacCharts/cpe_module/case_level_data_after_repacking/case_level_data_after_repacking",
                      "type": "link",
                      "title": "Case Level Data after Repacking",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 2,
                      "path": "/components/charts/tasmacCharts/cpe_module/indent/indent",
                      "type": "link",
                      "title": "Indent",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 5,
                      "path": "/components/charts/tasmacCharts/cpe_module/monthly_order/monthly_order",
                      "type": "link",
                      "title": "Monthly Order",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 10,
                      "path": "/components/charts/tasmacCharts/cpe_module/supplier_depot_level/supplier_depot_level",
                      "type": "link",
                      "title": "Supplier/Depot Level",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 18,
                      "path": "/components/charts/tasmacCharts/cpe_module/case_level_data_after_repackaging/case_level_data_after_repackaging",
                      "type": "link",
                      "title": "Case Level Data after Repackaging",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 12,
                      "path": "/components/charts/tasmacCharts/cpe_module/excise_label_series_mapping_with_brand_name_and_case_number/excise_label_series_mapping_with_brand_name_and_case_number",
                      "type": "link",
                      "title": "Excise Label Series Mapping with Brand Name and Case Number",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 8,
                      "path": "/components/charts/tasmacCharts/cpe_module/mapping_of_spool_no_with_supplier_name/mapping_of_spool_no_with_supplier_name",
                      "type": "link",
                      "title": "Mapping of Spool No with Supplier Name",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 9,
                      "path": "/components/charts/tasmacCharts/cpe_module/qr_2d_barcode_description/qr_2d_barcode_description",
                      "type": "link",
                      "title": "QR / 2D Barcode Description",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 13,
                      "path": "/components/charts/tasmacCharts/cpe_module/case_details_after_packing/case_details_after_packing",
                      "type": "link",
                      "title": "Case details after Packing",
                      "active": false,
                      "selected": false, "roleId": 1
                  }
              ]
          }
      ]
  },
  {
      "id": 25,
      // "menutitle": "Warehouse Management",
      "Items": [
          {
              "id": 11,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Warehouse Management",
              "children": [
                  {
                      "id": 25,
                      "path": "/components/charts/tasmacCharts/warehouse_management/depot_inventory_view/depot_inventory_view",
                      "type": "link",
                      "title": "Depot Inventory View",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 36,
                      "path": "/components/charts/tasmacCharts/warehouse_management/sample_taken_for_lab/sample_taken_for_lab",
                      "type": "link",
                      "title": "Sample taken for Lab",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 35,
                      "path": "/components/charts/tasmacCharts/warehouse_management/bottle_excise_label_number_of_damaged_bottles_not_available_future_use/bottle_excise_label_number_of_damaged_bottles_not_available_future_use",
                      "type": "link",
                      "title": "Bottle Excise Label Number of Damaged bottles not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 42,
                      "path": "/components/charts/tasmacCharts/warehouse_management/total_stock_availability/total_stock_availability",
                      "type": "link",
                      "title": "Total Stock Availability",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 23,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_level_data_after_repacking/case_level_data_after_repacking",
                      "type": "link",
                      "title": "Case Level Data after Repacking",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 31,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_number_damaged_not_available_after_stock_return/case_number_damaged_not_available_after_stock_return",
                      "type": "link",
                      "title": "Case Number of Damaged Case not available for future use after Stock return from RV",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 39,
                      "path": "/components/charts/tasmacCharts/warehouse_management/no_good_condition_damaged_repacked_repackaged_cases_transit/no_good_condition_damaged_repacked_repackaged_cases_transit",
                      "type": "link",
                      "title": "No. of Good Condition, Damaged, Repacked and Repackaged Cases during Transit",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 22,
                      "path": "/components/charts/tasmacCharts/warehouse_management/bottle_excise_label_number_of_damaged_bottles_not_available/bottle_excise_label_number_of_damaged_bottles_not_available",
                      "type": "link",
                      "title": "Bottle Excise Label Number of Damaged bottles not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 28,
                      "path": "/components/charts/tasmacCharts/warehouse_management/total_sales_to_fl2_fl3/total_sales_to_fl2_fl3",
                      "type": "link",
                      "title": "Total Sales to FL2/ FL3",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 30,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_level_data_after_repackaging_stock_return/case_level_data_after_repackaging_stock_return",
                      "type": "link",
                      "title": "Case Level Data after Repackaging of Stock Return from RV or IDT Stock",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 40,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_number_damaged_not_available_future_use/case_number_damaged_not_available_future_use",
                      "type": "link",
                      "title": "Case Number of Damaged Case not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 20,
                      "path": "/components/charts/tasmacCharts/warehouse_management/no_of_good_condition_damaged_repacked_repackaged_cases_transit/no_of_good_condition_damaged_repacked_repackaged_cases_transit",
                      "type": "link",
                      "title": "No. of Good Condition, Damaged, Repacked and Repackaged Cases during Transit",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 38,
                      "path": "/components/charts/tasmacCharts/warehouse_management/total_sales/total_sales",
                      "type": "link",
                      "title": "Total Sales",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 24,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_level_data_after_repackaging/case_level_data_after_repackaging",
                      "type": "link",
                      "title": "Case Level Data after Repackaging",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 34,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_number_of_damaged_case_not_available_future_use/case_number_of_damaged_case_not_available_future_use",
                      "type": "link",
                      "title": "Case Number of Damaged Case not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 33,
                      "path": "/components/charts/tasmacCharts/warehouse_management/no_of_good_condition_damaged_repacked_repackaged_cases_handling/no_of_good_condition_damaged_repacked_repackaged_cases_handling",
                      "type": "link",
                      "title": "No. of Good Condition, Damaged, Repacked and Repackaged Cases during Handling",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 44,
                      "path": "/components/charts/tasmacCharts/warehouse_management/shop_inventory_stock_age_view/shop_inventory_stock_age_view",
                      "type": "link",
                      "title": "Shop Inventory – Stock age view",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 32,
                      "path": "/components/charts/tasmacCharts/warehouse_management/bottle_excise_label_number_damaged_not_available_after_stock_return/bottle_excise_label_number_damaged_not_available_after_stock_return",
                      "type": "link",
                      "title": "Bottle Excise Label Number of Damaged bottles not available for future use after Stock return from RV",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 21,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_number_of_damaged_case_not_available/case_number_of_damaged_case_not_available",
                      "type": "link",
                      "title": "Case Number of Damaged Case not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 27,
                      "path": "/components/charts/tasmacCharts/warehouse_management/total_stock_transfer_to_rv/total_stock_transfer_to_rv",
                      "type": "link",
                      "title": "Total Stock Transfer to RV",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 26,
                      "path": "/components/charts/tasmacCharts/warehouse_management/depot_inventory_stock_age_view/depot_inventory_stock_age_view",
                      "type": "link",
                      "title": "Depot Inventory – Stock age view",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 37,
                      "path": "/components/charts/tasmacCharts/warehouse_management/sedimentary_stock/sedimentary_stock",
                      "type": "link",
                      "title": "Sedimentary Stock",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 41,
                      "path": "/components/charts/tasmacCharts/warehouse_management/bottle_excise_label_number_damaged_not_available/bottle_excise_label_number_damaged_not_available",
                      "type": "link",
                      "title": "Bottle Excise Label Number of Damaged bottles not available for future use",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 29,
                      "path": "/components/charts/tasmacCharts/warehouse_management/case_level_data_after_repacking_stock_return/case_level_data_after_repacking_stock_return",
                      "type": "link",
                      "title": "Case Level Data after Repacking of Stock Return from RV or IDT Stock",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 43,
                      "path": "/components/charts/tasmacCharts/warehouse_management/total_stock_return_to_depot/total_stock_return_to_depot",
                      "type": "link",
                      "title": "Total Stock Return to Depot",
                      "active": false,
                      "selected": false, "roleId": 1
                  }
              ]
          }
      ]
  },
  {
      "id": 48,
      // "menutitle": "Procurement",
      "Items": [
          {
              "id": 5,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Procurement",
              "children": [
                  {
                      "id": 48,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_registered_fl2_fl3/list_of_registered_fl2_fl3",
                      "type": "link",
                      "title": "List of Registered FL2/FL3",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 55,
                      "path": "/components/charts/tasmacCharts/procurement/main_order/main_order",
                      "type": "link",
                      "title": "Main Order",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 59,
                      "path": "/components/charts/tasmacCharts/procurement/eligibility_sheet_brand_pack_size_wise/eligibility_sheet_brand_pack_size_wise",
                      "type": "link",
                      "title": "Eligibility Sheet - Brand & Pack Size wise",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 67,
                      "path": "/components/charts/tasmacCharts/procurement/supplier_payment_final_summary/supplier_payment_final_summary",
                      "type": "link",
                      "title": "Supplier payment – final – Summary",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 63,
                      "path": "/components/charts/tasmacCharts/procurement/indent_request_summary/indent_request_summary",
                      "type": "link",
                      "title": "Indent Request Summary",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 53,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_facilities/list_of_facilities",
                      "type": "link",
                      "title": "List of Facilities",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 52,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_vendors_service_providers/list_of_vendors_service_providers",
                      "type": "link",
                      "title": "List of Vendors/Service Providers",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 57,
                      "path": "/components/charts/tasmacCharts/procurement/abstract_or_order_generated/abstract_or_order_generated",
                      "type": "link",
                      "title": "Abstract or Order Generated",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 66,
                      "path": "/components/charts/tasmacCharts/procurement/supplier_payment_advance_summary/supplier_payment_advance_summary",
                      "type": "link",
                      "title": "Supplier payment – advance – Summary",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 62,
                      "path": "/components/charts/tasmacCharts/procurement/indent_request_supplier_wise/indent_request_supplier_wise",
                      "type": "link",
                      "title": "Indent Request - Supplier Wise",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 46,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_brands_with_item_code_landed_cost_mrp/list_of_brands_with_item_code_landed_cost_mrp",
                      "type": "link",
                      "title": "List of Brands (with item code, landed cost & MRP)",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 51,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_transport_contractors/list_of_transport_contractors",
                      "type": "link",
                      "title": "List of Transport Contractors",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 61,
                      "path": "/components/charts/tasmacCharts/procurement/stock_in_days_report_depot/stock_in_days_report_depot",
                      "type": "link",
                      "title": "Stock in days report -depot",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 64,
                      "path": "/components/charts/tasmacCharts/procurement/indent_checklist/indent_checklist",
                      "type": "link",
                      "title": "Indent Checklist",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 49,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_bar_licensees/list_of_bar_licensees",
                      "type": "link",
                      "title": "List of Bar Licensees",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 45,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_suppliers/list_of_suppliers",
                      "type": "link",
                      "title": "List of Suppliers",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 56,
                      "path": "/components/charts/tasmacCharts/procurement/order_of_current_month/order_of_current_month",
                      "type": "link",
                      "title": "Order of Current Month",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 65,
                      "path": "/components/charts/tasmacCharts/procurement/indent/indent",
                      "type": "link",
                      "title": "Indent",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 50,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_auditors/list_of_auditors",
                      "type": "link",
                      "title": "List of Auditors",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 47,
                      "path": "/components/charts/tasmacCharts/procurement/list_of_rv_shops/list_of_rv_shops",
                      "type": "link",
                      "title": "List of RV Shops",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 58,
                      "path": "/components/charts/tasmacCharts/procurement/nil_report/nil_report",
                      "type": "link",
                      "title": "Nil Report",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 60,
                      "path": "/components/charts/tasmacCharts/procurement/eligibility_sheet_depot_wise/eligibility_sheet_depot_wise",
                      "type": "link",
                      "title": "Eligibility Sheet – Depot wise",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 54,
                      "path": "/components/charts/tasmacCharts/procurement/industrial_ranking_of_liquor_brands/industrial_ranking_of_liquor_brands",
                      "type": "link",
                      "title": "Industrial Ranking of Liquor Brands",
                      "active": false,
                      "selected": false, "roleId": 1
                  }
              ]
          }
      ]
  },
  {
      "id": 68,
      // "menutitle": "Supplier Module",
      "Items": [
          {
              "id": 8,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Supplier Module",
              "children": [
                  {
                      "id": 68,
                      "path": "/components/charts/tasmacCharts/supplier_module/transport_permit/transport_permit",
                      "type": "link",
                      "title": "Transport Permit",
                      "active": false,
                      "selected": false, "roleId": 1
                  }
              ]
          }
      ]
  },
  {
      "id": 90,
      // "menutitle": "Warehouse and wholesale module",
      "Items": [
          {
              "id": 10,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Warehouse and wholesale module",
              "children": [
                  {
                      "id": 90,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/supplier_wise_waiting_lorries_for_imfs_and_beer/supplier_wise_waiting_lorries_for_imfs_and_beer",
                      "type": "link",
                      "title": "Supplier wise Waiting Lorries for IMFS and Beer",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 80,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/demurrage_report_ifl/demurrage_report_ifl",
                      "type": "link",
                      "title": "Demurrage report (IFL)",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 87,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/godown_capacity_report/godown_capacity_report",
                      "type": "link",
                      "title": "Godown Capacity Report",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 82,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/inventory_status_reports/inventory_status_reports",
                      "type": "link",
                      "title": "Inventory status reports",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 89,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/supplier_wise_closing_stock_of_imfs_and_beer_scotch_and_wine/supplier_wise_closing_stock_of_imfs_and_beer_scotch_and_wine",
                      "type": "link",
                      "title": "Supplier wise Closing Stock of IMFS and Beer, Scotch and Wine",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 86,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/daily_sales_report_for_imfs_and_beer/daily_sales_report_for_imfs_and_beer",
                      "type": "link",
                      "title": "Daily Sales Report for IMFS and Beer",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 88,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/depot_wise_imfs_beer_sales_and_closing_balance/depot_wise_imfs_beer_sales_and_closing_balance",
                      "type": "link",
                      "title": "Depot wise IMFS & Beer Sales and Closing Balance",
                      "active": false,
                      "selected": false, "roleId": 1
                  },
                  {
                      "id": 91,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/indent_supply_and_percentage/indent_supply_and_percentage",
                      "type": "link",
                      "title": "Indent Supply and Percentage",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 73,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/stock_return_note_customer_return_note/stock_return_note_customer_return_note",
                      "type": "link",
                      "title": "Stock Return Note/Customer Return Note",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 74,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/condonation_of_loss_report/condonation_of_loss_report",
                      "type": "link",
                      "title": "Condonation of Loss report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 92,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/waiting_lorry_report/waiting_lorry_report",
                      "type": "link",
                      "title": "Waiting Lorry Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 93,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/depot_sales_report_daily_monthly_selected_date_range_2/depot_sales_report_daily_monthly_selected_date_range_2",
                      "type": "link",
                      "title": "Depot Sales Report -Daily/Monthly/Selected date range",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 72,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/idt_gra/idt_gra",
                      "type": "link",
                      "title": "IDT GRA",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 76,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/stock_age_report/stock_age_report",
                      "type": "link",
                      "title": "Stock Age Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 84,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/certificate_of_destruction/certificate_of_destruction",
                      "type": "link",
                      "title": "Certificate of Destruction",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 70,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/unloading_slip/unloading_slip",
                      "type": "link",
                      "title": "Unloading Slip",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 85,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/depot_sales_report_daily_monthly_selected_date_range/depot_sales_report_daily_monthly_selected_date_range",
                      "type": "link",
                      "title": "Depot Sales Report -Daily/Monthly/Selected date range",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 75,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/handling_loss_report/handling_loss_report",
                      "type": "link",
                      "title": "Handling loss report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 83,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/sediment_stock_availability_report/sediment_stock_availability_report",
                      "type": "link",
                      "title": "Sediment stock Availability report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 78,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/90_days_withheld_release_summary/90_days_withheld_release_summary",
                      "type": "link",
                      "title": "90 days Withheld/Release Summary",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 69,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/unloading_priority/unloading_priority",
                      "type": "link",
                      "title": "Unloading Priority",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 79,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/demurrage_report_imfs_and_beer/demurrage_report_imfs_and_beer",
                      "type": "link",
                      "title": "Demurrage report (IMFS and Beer)",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 71,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/gra/gra",
                      "type": "link",
                      "title": "GRA",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 81,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/master_stock_register/master_stock_register",
                      "type": "link",
                      "title": "Master Stock Register",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 77,
                      "path": "/components/charts/tasmacCharts/warehouse_and_wholesale_module/90_days_recovery_cost_calculation_sheet_report/90_days_recovery_cost_calculation_sheet_report",
                      "type": "link",
                      "title": "90 days recovery Cost Calculation Sheet report",
                      "active": false,
                      "selected": false, "roleId": 2
                  }
              ]
          }
      ]
  },
  {
      "id": 102,
      // "menutitle": "WholeSale Operations",
      "Items": [
          {
              "id": 12,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "WholeSale Operations",
              "children": [
                  {
                      "id": 102,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/idt_order/idt_order",
                      "type": "link",
                      "title": "IDT Order",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 101,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/transport_permit_wholesale_operations/transport_permit_wholesale_operations",
                      "type": "link",
                      "title": "Transport Permit",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 99,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/fl2_fl3_invoice/fl2_fl3_invoice",
                      "type": "link",
                      "title": "FL2/FL3 Invoice",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 96,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/transport_permit_wholesale/transport_permit_wholesale",
                      "type": "link",
                      "title": "Transport Permit",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 98,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/fl2_fl3_indent_request/fl2_fl3_indent_request",
                      "type": "link",
                      "title": "FL2/FL3 indent Request",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 95,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/stock_transfer_invoice_rv/stock_transfer_invoice_rv",
                      "type": "link",
                      "title": "Stock Transfer Invoice (RV)",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 97,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/depot_allocation_order_for_fl2_fl3/depot_allocation_order_for_fl2_fl3",
                      "type": "link",
                      "title": "Depot Allocation Order for FL2/FL3",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 103,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/stock_diversion_order/stock_diversion_order",
                      "type": "link",
                      "title": "Stock Diversion Order",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 94,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/rv_shop_indent_requests/rv_shop_indent_requests",
                      "type": "link",
                      "title": "RV Shop Indent Requests",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 100,
                      "path": "/components/charts/tasmacCharts/wholesale_operations/transport_permit_eso/transport_permit_eso",
                      "type": "link",
                      "title": "Transport Permit -ESO",
                      "active": false,
                      "selected": false, "roleId": 2
                  }
              ]
          }
      ]
  },
  {
      "id": 115,
      // "menutitle": "Retail Module Reports",
      "Items": [
          {
              "id": 6,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Retail Module Reports",
              "children": [
                  {
                      "id": 115,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/empty_carton_report_dm_office/empty_carton_report_dm_office",
                      "type": "link",
                      "title": "Empty Carton Report (DM Office)",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 111,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/stock_age_report_over_90_days_depot/stock_age_report_over_90_days_depot",
                      "type": "link",
                      "title": "Stock Age Report (>90 Days) - Depot",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 105,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/daily_stock_receipt_report/daily_stock_receipt_report",
                      "type": "link",
                      "title": "Daily Stock Receipt Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 116,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/shop_inventory_register/shop_inventory_register",
                      "type": "link",
                      "title": "Shop Inventory Register",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 106,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/daily_sales_report/daily_sales_report",
                      "type": "link",
                      "title": "Daily Sales Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 104,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/rv_stock_receipt_report/rv_stock_receipt_report",
                      "type": "link",
                      "title": "RV Stock Receipt Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 107,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/current_stock_report/current_stock_report",
                      "type": "link",
                      "title": "Current Stock Report",
                      "active": false,
                      "selected": false, "roleId": 2
                  },
                  {
                      "id": 108,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/monthly_abstract_report/monthly_abstract_report",
                      "type": "link",
                      "title": "Monthly Abstract Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 113,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/stock_return_note_shop_generated/stock_return_note_shop_generated",
                      "type": "link",
                      "title": "Stock Return Note (Shop Generated)",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 110,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/bank_remittance_entry/bank_remittance_entry",
                      "type": "link",
                      "title": "Bank Remittance Entry",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 114,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/empty_carton_report_rv_shop/empty_carton_report_rv_shop",
                      "type": "link",
                      "title": "Empty Carton Report (RV Shop)",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 112,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/stock_return_note/stock_return_note",
                      "type": "link",
                      "title": "Stock return Note",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 109,
                      "path": "/components/charts/tasmacCharts/retail_module_reports/90_days_dead_stock_report_rv_shop/90_days_dead_stock_report_rv_shop",
                      "type": "link",
                      "title": "90 Days / Dead Stock Report (RV Shop)",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  },
  {
      "id": 125,
      // "menutitle": "Shop Sales Reports",
      "Items": [
          {
              "id": 7,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Shop Sales Reports",
              "children": [
                  {
                      "id": 125,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/yoy_sales_comparison_imfs_beer/yoy_sales_comparison_imfs_beer",
                      "type": "link",
                      "title": "YoY Sales Comparison - IMFS and Beer (RV Transfer + FL2/ FL3)",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 118,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/dm_report/dm_report",
                      "type": "link",
                      "title": "DM Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 121,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/stock_in_days_report/stock_in_days_report",
                      "type": "link",
                      "title": "Stock In Days Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 122,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/district_wise_volume_sales_closing_stock/district_wise_volume_sales_closing_stock",
                      "type": "link",
                      "title": "District wise Volume of Sales and Closing stock per Shop",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 119,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/srm_report/srm_report",
                      "type": "link",
                      "title": "SRM Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 120,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/daily_shop_sales_report/daily_shop_sales_report",
                      "type": "link",
                      "title": "Daily Shop sales report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 123,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/shop_wise_volume_sales/shop_wise_volume_sales",
                      "type": "link",
                      "title": "Shop wise Volume & Volume Sales",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 117,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/shop_sales_report_adsp_report/shop_sales_report_adsp_report",
                      "type": "link",
                      "title": "Shop sales report -ADSP Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 124,
                      "path": "/components/charts/tasmacCharts/shop_sales_reports/sales_particular_day_shop_dm_office/sales_particular_day_shop_dm_office",
                      "type": "link",
                      "title": "Sales Particular for the day – shop wise & DM Office wise",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  },
  {
      "id": 128,
      // "menutitle": "IFL Sales Reports",
      "Items": [
          {
              "id": 4,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "IFL Sales Reports",
              "children": [
                  {
                      "id": 128,
                      "path": "/components/charts/tasmacCharts/ifl_sales_reports/audit_report_rv_shop_depot/audit_report_rv_shop_depot",
                      "type": "link",
                      "title": "Audit report – RV Shop, Depot, DM Office, SRM Office, HO",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 129,
                      "path": "/components/charts/tasmacCharts/ifl_sales_reports/inspection_report_rv_shop/inspection_report_rv_shop",
                      "type": "link",
                      "title": "Inspection Report – RV Shop",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 127,
                      "path": "/components/charts/tasmacCharts/ifl_sales_reports/ifl_sales_report_rv_shops/ifl_sales_report_rv_shops",
                      "type": "link",
                      "title": "IFL Sales Report- RV Shops",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 126,
                      "path": "/components/charts/tasmacCharts/ifl_sales_reports/ifl_sales_report_fl2_fl3/ifl_sales_report_fl2_fl3",
                      "type": "link",
                      "title": "IFL Sales Report- FL2/FL3",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  },
  {
      "id": 135,
      // "menutitle": "Supplier Module - Auditor",
      "Items": [
          {
              "id": 9,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Supplier Module - Auditor",
              "children": [
                  {
                      "id": 135,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/dm_office_audit_report/dm_office_audit_report",
                      "type": "link",
                      "title": "DM Office Audit Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 137,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/srm_office_audit_report/srm_office_audit_report",
                      "type": "link",
                      "title": "SRM office Audit Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 136,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/depot_audit_report/depot_audit_report",
                      "type": "link",
                      "title": "Depot Audit Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 134,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/rv_audit_report/rv_audit_report",
                      "type": "link",
                      "title": "RV Audit Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 133,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/bank_remittance_report/bank_remittance_report",
                      "type": "link",
                      "title": "Bank Remittance Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 131,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/monthly_stock_verification_rv_shop/monthly_stock_verification_rv_shop",
                      "type": "link",
                      "title": "Monthly Stock Verification Report of RV Shop",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 130,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/audit_inputs_rv_shop/audit_inputs_rv_shop",
                      "type": "link",
                      "title": "Audit Inputs - RV Shop",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 132,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/monthly_abstract_rv_shop/monthly_abstract_rv_shop",
                      "type": "link",
                      "title": "Monthly Abstract of RV Shop",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 138,
                      "path": "/components/charts/tasmacCharts/supplier_module_-_auditor/ho_audit_report/ho_audit_report",
                      "type": "link",
                      "title": "HO Audit Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  },
  {
      "id": 139,
      // "menutitle": "Establishment Module - Inspection",
      "Items": [
          {
              "id": 3,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Establishment Module - Inspection",
              "children": [
                  {
                      "id": 139,
                      "path": "/components/charts/tasmacCharts/establishment_module_-_inspection/vigilance_inspection_report/vigilance_inspection_report",
                      "type": "link",
                      "title": "Vigilance Inspection Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 141,
                      "path": "/components/charts/tasmacCharts/establishment_module_-_inspection/srm_dm_inspection_report/srm_dm_inspection_report",
                      "type": "link",
                      "title": "SRM / DM Inspection Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  },
                  {
                      "id": 140,
                      "path": "/components/charts/tasmacCharts/establishment_module_-_inspection/flying_squad_inspection_report/flying_squad_inspection_report",
                      "type": "link",
                      "title": "Flying Squad Inspection Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  },
  {
      "id": 142,
      // "menutitle": "Common",
      "Items": [
          {
              "id": 1,
              "icon": ChartsSvg,
              "type": "sub",
              "title": "Common",
              "children": [
                  {
                      "id": 142,
                      "path": "/components/charts/tasmacCharts/common/audit_trail_report/audit_trail_report",
                      "type": "link",
                      "title": "Audit Trail Report",
                      "active": false,
                      "selected": false, "roleId": 3
                  }
              ]
          }
      ]
  }
];
export default MenuItems;
