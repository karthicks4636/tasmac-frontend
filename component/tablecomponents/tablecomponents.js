import React, { useState } from "react";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";

const TableComponent = ({
  columns,
  filteredData,
  currentPage,
  pageSize,
  onDoubleClick,
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);

  const handleDoubleClick = (rowData) => {
    onDoubleClick({
      rowData: rowData,
    });
  };

  return (
    <DataGrid
      rows={
        filteredData &&
        filteredData.map((row, index) => ({ id: index, ...row }))
      } // Add unique id to each row
      columns={
        columns &&
        columns.map((col) => ({
          field: col.field, // Adjust according to your column data
          headerName: col.title,
          headerClassName: "super-app-theme--header",
          flex: 1,
          filterable: true,
        }))
      }
      showColumnVerticalBorder
      // pageSize={pageSize}
      page={currentPage - 1}
      onPageChange={(params) =>
        handlePageChange({ currentPage: params.page + 1 })
      }
      pageSizeOptions={[5, 10, 20, 50, 100]}
      pageSize={10}
      paginationMode="client"
      autoHeight
      slots={{
        toolbar: GridToolbar, // Use FilterToolbar as the toolbar component
      }}
      onRowDoubleClick={(params) => handleDoubleClick(params.row)}
      slotProps={{
        toolbar: {
          printOptions: { disableToolbarButton: true },
          csvOptions: { disableToolbarButton: true },
        },
      }}
      sx={{
        boxShadow: 2,
        border: 0,
        "& .super-app-theme--header": {
          backgroundColor: "rgba(4, 21 ,243, 0.21)",
          //color: 'rgba(255, 255, 255, 1)',
          fontStyle: "bold",
        },
      }}
    />
  );
};

export default TableComponent;
