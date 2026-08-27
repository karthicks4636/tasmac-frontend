const SearchData = (allData, searchQuery) => {
  return allData.length > 0
    ? allData && allData.filter((item) => {
        const searchFields = Object.values(item).join(" ").toLowerCase();
        return searchFields.includes(searchQuery.toLowerCase());
      })
    : [];
};

export default SearchData;
