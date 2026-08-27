// const filteredData =
  //   allData.length > 0
  //     ? allData.filter((item) => {
  //       const searchFields = Object.values(item).join(" ").toLowerCase();
  //       return searchFields.includes(searchQuery.toLowerCase());
  //     })
  //     : [];

  
  // const handlePageChange = (page) => {
  //   setCurrentPage(page);
  //   const startIndex = (page - 1) * pageSize;
  //   const endIndex = page * pageSize;
  //   const total = filteredData
  //     .slice(startIndex, endIndex)
  //     .reduce((acc, item) => acc + parseInt(item.noOfHologram, 10), 0);
  //   setTotalCount(total);
  // };

  // const pageSizeOptions = [
  //   { value: "5", label: "5" },
  //   { value: "10", label: "10" },
  //   { value: "20", label: "20" },
  //   { value: "100", label: "100" },
  // ];