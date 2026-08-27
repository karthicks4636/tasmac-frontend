const ExactSearch = (allData, searchQuery) => {
    // console.log('searchQuery', searchQuery);
    try{
    // Ensure searchQuery is a string and not null or undefined
    const query = searchQuery ? String(searchQuery).toLowerCase() : '';

    return allData.length > 0
        ? allData.filter((item) => {
            // Search for an exact match in any field
            return Object.values(item).some(value =>
                String(value).toLowerCase() === query
            );
        })
        : [];
    }catch(e) {
        console.error('error in ExactSearch', e);
    }
};

export default ExactSearch;
