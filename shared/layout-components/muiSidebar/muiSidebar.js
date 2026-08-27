import React, { useState, useEffect } from 'react';
import { List, ListItem, ListItemText, Collapse } from '@mui/material';
import { ExpandLess, ExpandMore } from '@mui/icons-material';
import { Fragment } from 'react';
import axios from 'axios';
import fetchMenu from '../sidebar/fetchMenu';
import { MuiSidebarData } from './muiSidebarData';

const SidebarItem = ({ item }) => {
  const [open, setOpen] = useState(false);

  const handleClick = () => {
    setOpen(!open);
  };

  return (
    <Fragment>
      <div className='grid grid-cols-1'>
        <ListItem button onClick={handleClick}>
          {item.icon && (
            <div
              dangerouslySetInnerHTML={{ __html: item.icon }}
              className='side-menu__icon'
            />
          )}
          <ListItemText primary={item.title} />
          {item.children && (open ? <ExpandLess /> : <ExpandMore />)}
        </ListItem>
        {item.children && (
          <Collapse in={open} timeout='auto' unmountOnExit>
            <List component='div' disablePadding>
              {item.children.map((child) => (
                <SidebarItem key={child.id} item={child} />
              ))}
            </List>
          </Collapse>
        )}
      </div>
    </Fragment>
  );
};

const MuiSidebar = () => {
  const [data, setData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // const response = await axios.post('https://api.example.com/sidebar-data');
        // const response = await axios.post(
        //   `${apiUrl}/GetDashboardMenuItemsByRole`, // http://172.20.1.219:3050/GetDashboardMenuItemsByRole
        //   { p_roleId: 1 },
        //   {
        //     headers: {
        //       "Content-Type": "application/x-www-form-urlencoded",
        //       // Authorization: `Bearer ${token}`,
        //     },
        //   }
        // );
        const menu = await fetchMenu(1);
        console.log("sidebar data", menu);
        setData(menu);
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    };

    fetchData();
  }, []);

  return (
    <List
      className='grid grid-col-1 w-10'
      style={{
        padding: 0,
        marginTop: 100,
        overflowWrap: 'break-word',
        alignItems: 'center',
        overflow: 'clip',
        display: 'flex',
        flex: 1,
      }}
    >
      <aside className='app-sidebar' id='sidebar'>
      <nav className='main-menu-container nav nav-pills flex-column sub-open text-gray-100'>
  {data.map((itemGroup) => {
    // Log the itemGroup data here if needed
    console.log('Side Bar Data (itemGroup): ', itemGroup);

    return itemGroup.Items.map((item) => (
      // Log the item data here if needed
      console.log('Side Bar Data (item): ', item),
      <SidebarItem key={item.id} item={item} />
    ));
  })}
</nav>

      </aside>
    </List>
  );
};

export default MuiSidebar;
