import React, { useState } from 'react';
import Select from "react-select";
import { pageSizeOptions } from "@/component/pagination/pageSize";

const PaginationButton = ({ pageNumber, onClick, isCurrent }) => {
  return (
    <button
      className={`w-10 h-10 bg-transparent text-gray-500 hover:bg-primary hover:text-white p-2 inline-flex justify-center items-center text-sm font-medium rounded-full`}
      onClick={() => onClick(pageNumber)}
      aria-current={isCurrent ? 'page' : undefined}
    >
      {pageNumber}
    </button>
  );
};

const Pagination = ({ totalPages, onPageSizeChange, onPageChange }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState("10");

  const handlePageChange = (page) => {
    setCurrentPage(page);
    onPageChange({
      currentPage: page,
    });
    // You can use startIndex and endIndex as needed in your application
    const startIndex = (page - 1) * pageSize;
    const endIndex = page * pageSize;
  };

  const renderPaginationButtons = () => {
    const buttons = [];
    const maxButtonsToShow = 10;
    const showEllipsis = totalPages > maxButtonsToShow;

    // Calculate the range of buttons to show
    let startPage = Math.max(1, currentPage - 4);
    let endPage = Math.min(totalPages, startPage + maxButtonsToShow - 1);

    // Adjust the startPage if there are fewer than maxButtonsToShow pages
    startPage = Math.max(1, endPage - maxButtonsToShow + 1);

    // Show the first button
    if (startPage > 1) {
      buttons.push(
        <PaginationButton
          key={1}
          pageNumber={1}
          onClick={handlePageChange}
          isCurrent={currentPage === 1}
        />
      );

      // Show ellipsis if there is a gap between the first button and the startPage
      if (startPage > 2) {
        buttons.push(
          <span key="startEllipsis" className="text-gray-500 mx-2">
            ...
          </span>
        );
      }
    }

    // Show the range of buttons
    for (let i = startPage; i <= endPage; i++) {
      buttons.push(
        <PaginationButton
          key={i}
          pageNumber={i}
          onClick={handlePageChange}
          isCurrent={currentPage === i}
        />
      );
    }

    // Show ellipsis if there is a gap between the endPage and the last button
    if (endPage < totalPages - 1) {
      buttons.push(
        <span key="endEllipsis" className="text-gray-500 mx-2">
          ...
        </span>
      );
    }

    // Show the last button
    if (endPage < totalPages) {
      buttons.push(
        <PaginationButton
          key={totalPages}
          pageNumber={totalPages}
          onClick={handlePageChange}
          isCurrent={currentPage === totalPages}
        />
      );
    }

    return buttons;
  };

  const handlePageSize = (option) => {
    setPageSize(option.value) // || defaultValue
    onPageSizeChange({
      pageSize: option.value,
      currentPage: 1
    });
};

  return (
    <nav className="flex justify-end items-center space-x-2 rtl:space-x-reverse mt-5">
      <Select
              classNamePrefix="react-select"
              id="react-select-3-live-region"
              options={pageSizeOptions}
              defaultValue={pageSizeOptions.find(
                (option) => option.value === pageSize
              )}
              onChange={(option) => handlePageSize(option)}
            />
      {currentPage > 1 && (
        <button
          className={`w-10 h-10 bg-transparent text-gray-500 hover:bg-primary hover:text-white p-2 inline-flex justify-center text-sm font-medium items-center gap-2 rounded-full`}
          onClick={() => handlePageChange(currentPage - 1)}
        >
          <span aria-hidden="true">«</span>
          <span className="sr-only">Previous</span>
        </button>
      )}
      {renderPaginationButtons()}
      {currentPage < totalPages && (
        <button
          className={`w-10 h-10 bg-transparent text-gray-500 hover:bg-primary hover:text-white p-2 inline-flex justify-center text-sm font-medium items-center gap-2 rounded-full`}
          onClick={() => handlePageChange(currentPage + 1)}
        >
          <span className="sr-only">Next</span>
          <span aria-hidden="true">»</span>
        </button>
      )}
    </nav>
  );
};

export default Pagination;
// export { getPageSize }; // Export the getter function
