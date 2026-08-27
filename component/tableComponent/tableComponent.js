// tableComponent.js
import React, { useEffect, useState } from "react";

const TableComponent = ({
  columns,
  filteredData,
  currentPage,
  pageSize,
  // onDoubleClick,
}) => {
  const [hoveredRow, setHoveredRow] = useState(null);

  const handleDoubleClick = (rowData) => {
    // onDoubleClick({
    //   rowData: rowData
    // });
  };

  return (
    <table
      className="ti-custom-table ti-custom-table-head ti-head-secondary table-bordered rounded-md"
      data-options="width:'100%'"
    >
      <thead>
        <tr
          className="!divide-secondary/10 dark:!divide-secondary/10"
          style={{ lineHeight: "0.5rem" }}
        >
          {columns && columns.map((column) => (
            <th
              key={column.field}
              data-options={`field:'${column.field}',align:'center'`}
              sortable="true"
              scope="col"
              className="!text-gray-800 dark:!text-white/70"
            >
              {column.title}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {filteredData && filteredData.length === 0 ? (
          <tr style={{ lineHeight: "0.5", padding: "1%" }}>
            <td
              colSpan={columns.length}
              className="text-center"
              style={{ lineHeight: "2rem", padding: "0" }}
            >
              No data found
            </td>
          </tr>
        ) : (
          filteredData
            .slice((currentPage - 1) * pageSize, currentPage * pageSize)
            .map((rowData, index) => (
              <tr
                key={rowData.id}
                onMouseEnter={() => setHoveredRow(index)}
                onMouseLeave={() => setHoveredRow(null)}
                style={{
                  lineHeight: "0.5rem",
                  padding: "0",
                  cursor: "pointer",
                  backgroundColor:
                    index === hoveredRow ? "#e2e8f0" : "transparent",
                }}
                onDoubleClick={() => handleDoubleClick(rowData)}
              >
                {columns.map((column) => (
                  <td key={column.field} style={{ lineHeight: "0.7%" }}>
                    {rowData[column.field]}
                  </td>
                ))}
              </tr>
            ))
        )}
      </tbody>
    </table>
  );
};

export default TableComponent;
