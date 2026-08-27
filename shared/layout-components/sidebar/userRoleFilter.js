export const filterMenuItemsByRoleId = (menuItems, roleIdToFilter) => {
    const filteredMenu = menuItems.map(category => ({
      ...category,
      Items: category.Items.filter(item => item.roleId == roleIdToFilter)
    })).filter(category => category.Items.length > 0);
    console.log("abcdefghijklmnopqrstuvwxyz",filteredMenu);
    return filteredMenu;
  };