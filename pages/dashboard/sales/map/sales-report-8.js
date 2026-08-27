import React, { useEffect, useState, useRef } from 'react';
import { GoogleMap, LoadScript, InfoWindowF } from '@react-google-maps/api';
import fetchSalesData from '@/shared/data/chartData/fetchSalesData';
import SalesDashboardFilterDate from "@/shared/filters/salesDashboardFilter-date";
import Seo from '@/shared/layout-components/seo/seo';
import { checkAndHandleSession } from "@/shared/auth/commonSessionAuth";
import styles from "@/styles/zoom.module.css";
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import DotSpinLoader from '@/shared/layout-components/loader/dotSpinner';
import GrowthChartComponent from '@/shared/mapComponents/growthChart';
import MultiColorButton from '@/component/multicolorButton';
import { MarkerWithLabel } from '@googlemaps/markerwithlabel';
import DateFilter from '@/shared/filters/dateFilter';

const API_KEY = process.env.MAP_API_KEY;

const MapPage = () => {
    const [mapData, setMapData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [shopnumber, setShopnumber] = useState(null);
    const [positiveMarkers, setPositiveMarkers] = useState([]);
    const [negativeMarkers, setNegativeMarkers] = useState([]);
    const [borderMarkers, setBorderMarkers] = useState([]);
    const [pilotMarkers, setPilotMarkers] = useState([]);
    const [barMarkers, setBarMarkers] = useState([]);
    const [topMarkers, setTopMarkers] = useState([]);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [officeMarkers, setOfficeMarkers] = useState([]);
    const [fl2fl3Markers, setFl2fl3Markers] = useState([]);
    const [tempData, setTempData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTaluka, setSelectedTaluka] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState({ regionId: 0, regionName: '' });
    const [infoWindowData, setInfoWindowData] = useState(null);
    const defaultCenter = {
        lat: 11.1271,
        lng: 78.6569
    };
    const [center, setCenter] = useState(defaultCenter);
    const mapRef = useRef(null);

    useEffect(() => {
        checkAndHandleSession();
        if (startDate && endDate) {
            fetchAndAddMarkers();
        }
        setCenter(defaultCenter);
    }, [selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate]);

    async function fetchAndAddMarkers() {
        setLoading(true);
        const data = await fetchLocations(selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 <= 0));
        setBorderMarkers(data.filter(marker => marker.isBorder === 1));
        setPilotMarkers(data.filter(marker => marker.isPilotShop === 1));
        setBarMarkers(data.filter(marker => marker.isBar === 1));
        setTopMarkers([
            ...data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
            ...data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
        ]);
        setTempData(data.filter(marker => marker.Growth_2024_2023 != null));
        setMapData(data);
        setOfficeMarkers(data.filter(marker => marker.srmOffice !== null || marker.dmOffice !== null || marker.depotOffice !== null));
        setFl2fl3Markers(data.filter(marker => marker.fl2fl3 !== null));
        addMarkersToMap(mapRef.current, data);
        setLoading(false);
    }

    async function fetchLocations(selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate) {
        const data = await fetchSalesData("dashboardReportArchive_8", selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate);
        const response = data.data;
        console.log("data", data.data);
        return response;
    }

    const handleFilterChange = (values) => {
        if (
            selectedDistrict !== values.selectedDistrict ||
            startDate !== values.startDate ||
            endDate !== values.endDate ||
            selectedRegion !== values.selectedRegion ||
            selectedTaluka !== values.selectedTaluka
        ) {
            setSelectedDistrict(values.selectedDistrict);
            setStartDate(values.startDate);
            setEndDate(values.endDate);
            setSelectedRegion(values.selectedRegion);
            setSelectedTaluka(values.selectedTaluka);
            setSearchQuery("");
        }
    };

    const handleMapSearch = (event) => {
        setSearchQuery(event.target.value);
        if (tempData) {
            const filteredData = event.target.value
                ? tempData.filter(item => item.name && item.name.toString() === event.target.value)
                : tempData;

            const matchingItem = tempData.find(item => item.name && item.name.toString() === event.target.value);
            if (matchingItem) {
                setCenter({ lat: parseFloat(matchingItem.lat), lng: parseFloat(matchingItem.lng) });
            } else {
                setCenter(null);
            }

            setMapData(filteredData);
            addMarkersToMap(mapRef.current, filteredData);
        } else {
            console.error("tempData does not exist.");
        }
    };

    const handleNearestShopLocation = (mainShop, nearestShops) => {
        if (tempData) {
            const mainShopNumber = parseInt(mainShop, 10);
            const nearestShopArray = nearestShops.split(',').map(shop => parseInt(shop.trim(), 10));

            const filteredData = tempData.filter(item => {
                const itemName = parseInt(item.name, 10);
                return itemName === mainShopNumber || nearestShopArray.includes(itemName);
            });

            const matchingItem = filteredData.find(item => parseInt(item.name, 10) === mainShopNumber);
            if (matchingItem) {
                setCenter({ lat: parseFloat(matchingItem.lat), lng: parseFloat(matchingItem.lng) });
            } else {
                setCenter(null);
            }

            setMapData(filteredData);
            addMarkersToMap(mapRef.current, filteredData);
            setInfoWindowData(null);
        } else {
            console.error("tempData does not exist.");
        }
    };

    const handleMarkerTypeClick = (data) => {
        setMapData(data);
        addMarkersToMap(mapRef.current, data);
    };

    const handleBorderShopClick = (data) => {
        setMapData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setTopMarkers([
            ...data.filter(marker => marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
            ...data.filter(marker => marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
        ]);
        addMarkersToMap(mapRef.current, data);
    };

    const handleBarShopClick = (data) => {
        setMapData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setBorderMarkers(data.filter(marker => marker.isBorder === 1));
        setTopMarkers([
            ...data.filter(marker => marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
            ...data.filter(marker => marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
        ]);
        addMarkersToMap(mapRef.current, data);
    };

    const handleTopShopClick = (data) => {
        setMapData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        addMarkersToMap(mapRef.current, data);
    };

    const handleGrowthChartComponent = (data) => {
        setShopnumber(data);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setShopnumber(null);
    };

    const containerStyle = {
        width: '100%',
        height: '100%'
    };

    const handleMarkerClick = (location) => {
        setInfoWindowData({
            position: { lat: Number(location.lat), lng: Number(location.lng) },
            content: location,
        });
    };

    const loadDistrictData = (district, mapInstance) => {
        fetch("http://dashboardapi-uat.tasmace2e.in/geo-json/tamilnadu/")
            .then((response) => response.json())
            .then((data) => {
                if (data.features.length > 0) {
                    mapInstance.data.forEach((feature) => mapInstance.data.remove(feature)); // Clear all previous data
                    mapInstance.data.addGeoJson(data);

                    mapInstance.data.setStyle((feature) => {
                        if (feature.getProperty('NAME_2') === district) {
                            return {
                                fillColor: 'yellow',
                                strokeColor: 'black',
                                strokeWeight: 1,
                                fillOpacity: 0.8,
                            };
                        } else {
                            return {
                                visible: false,
                            };
                        }
                    });

                    if (data.center) {
                        mapInstance.setCenter({ lat: data.center.lat, lng: data.center.lng });
                        mapInstance.setZoom(data.zoom || 10);
                    }
                } else {
                    alert('District not found');
                }
            })
            .catch((error) => {
                console.error("Error loading district data:", error);
                alert("Failed to load district data");
            });
    };

    const loadFullTamilNaduData = (mapInstance) => {
        fetch("http://dashboardapi-uat.tasmace2e.in/geo-json/tamilnadu/")
            .then((response) => response.json())
            .then((data) => {
                mapInstance.data.forEach((feature) => mapInstance.data.remove(feature)); // Clear previous data
                mapInstance.data.addGeoJson(data); // Add new GeoJSON data

                // Style the GeoJSON boundaries
                mapInstance.data.setStyle({
                    fillColor: 'gray',
                    weight: 2, // Make the border thicker
                    opacity: 1,
                    color: 'black', // Ensure the border color is black
                    fillOpacity: 0.6, // Set fill opacity
                });

                // Adjust zoom and center based on the bounds of the loaded data
                const bounds = new window.google.maps.LatLngBounds();
                mapInstance.data.forEach((feature) => {
                    feature.getGeometry().forEachLatLng((latLng) => bounds.extend(latLng));
                });
                mapInstance.fitBounds(bounds);
            })
            .catch((error) => {
                console.error("Error loading full Tamil Nadu data:", error);
            });
    };

    function addMarkersToMap(mapInstance, locations) {
        if (!mapInstance) {
            console.error('Map instance is not available');
            return;
        }

        // Clear existing markers and their labels
        if (mapInstance.markers) {
            mapInstance.markers.forEach(marker => {
                if (marker.labelInstance) {
                    marker.labelInstance.setMap(null);
                }
                marker.setMap(null);
            });
            mapInstance.markers = [];
        } else {
            mapInstance.markers = [];
        }

        // Define different icon URLs based on conditions
        const iconUrls = {
            growthPositive: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
            growthNegative: 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
            srmOffice: 'https://crossdev.propixtech.com/map/ico/srm.ico',
            dmOffice: 'https://crossdev.propixtech.com/map/ico/district.ico',
            depotOffice: 'https://crossdev.propixtech.com/map/ico/depot.ico',
            fl2fl3: 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
        };

        // Create markers without labels initially
        locations.forEach(location => {
            const latLng = new window.google.maps.LatLng(Number(location.lat), Number(location.lng));
            let iconUrl = null;
            let locationName = null;

            // Determine the icon based on conditions
            if (location.srmOffice) {
                iconUrl = iconUrls.srmOffice;
                locationName = location.srmOffice;
            } else if (location.dmOffice) {
                iconUrl = iconUrls.dmOffice;
                locationName = location.dmOffice;
            } else if (location.depotOffice) {
                iconUrl = iconUrls.depotOffice;
                locationName = location.depotOffice;
            } else if (location.fl2fl3) {
                iconUrl = iconUrls.fl2fl3;
                locationName = location.fl2fl3;
            } else if (location.Growth_2024_2023 != null && location.Growth_2024_2023 > 0) {
                iconUrl = iconUrls.growthPositive;
                locationName = location.name;
            } else if (location.Growth_2024_2023 != null && location.Growth_2024_2023 <= 0) {
                iconUrl = iconUrls.growthNegative;
                locationName = location.name;
            }

            // Skip marker creation if no conditions match
            if (!iconUrl) {
                return;
            }

            const marker = new window.google.maps.Marker({
                position: latLng,
                map: mapInstance,
                icon: iconUrl,
            });

            marker.addListener('click', () => handleMarkerClick(location));
            marker.locationData = location;
            marker.labelContent = `<div class="bg-yellow-300 text-black text-xs px-2 py-1 rounded-md font-bold z-0 pointer-events-none">${JSON.stringify(locationName)}</div>`;
            marker.labelVisible = false;

            mapInstance.markers.push(marker);
        });

        // Function to update marker labels based on zoom level and visibility
        function updateMarkerLabels() {
            const zoomLevel = mapInstance.getZoom();

            if (zoomLevel !== undefined && zoomLevel <= 12) {
                mapInstance.markers.forEach(marker => {
                    if (marker.labelInstance) {
                        marker.labelInstance.setMap(null);
                        marker.labelInstance.set('labelVisible', false);
                    }
                });
                return;
            }

            const bounds = mapInstance.getBounds();
            if (!bounds) {
                return;
            }

            function updateMarkerLabels() {
                requestAnimationFrame(() => {
                    mapInstance.markers.forEach(marker => {
                        const markerPosition = marker.getPosition();
                        if (bounds.contains(markerPosition)) {
                            if (!marker.labelInstance) {
                                marker.labelInstance = new MarkerWithLabel({
                                    position: markerPosition,
                                    map: mapInstance,
                                    icon: marker.getIcon(),
                                    labelContent: marker.labelContent,
                                    labelAnchor: new window.google.maps.Point(0, 0),
                                    labelStyle: { opacity: 0.75, zIndex: -1 },
                                    labelVisible: true
                                });
                            } else {
                                if (!marker.labelVisible) {
                                    marker.labelInstance.set('labelVisible', true);
                                    marker.labelInstance.set('labelContent', marker.labelContent);
                                    marker.labelInstance.setMap(mapInstance);
                                    marker.labelVisible = true;
                                }
                            }
                        } else if (marker.labelInstance && marker.labelVisible) {
                            marker.labelInstance.set('labelVisible', false);
                            marker.labelInstance.setMap(null);
                            marker.labelVisible = false;
                        }
                    });
                });
            }

            mapInstance.addListener('zoom_changed', updateMarkerLabels);
            mapInstance.addListener('bounds_changed', updateMarkerLabels);
            google.maps.event.addListenerOnce(mapInstance, 'tilesloaded', updateMarkerLabels);
        }
    }

    return (
        <div className={loading ? 'cursor-wait' : ''}>
            <Seo title="RV Shops Map" />
            <div className='mt-4'>
                <SalesDashboardFilterDate onFilterChange={handleFilterChange} />
            </div>
            <div
                className='box'
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}
            >
                <div className=' box-header flex flex-wrap items-center justify-between gap-y-3'>
                    <div className='flex flex-wrap items-center justify-start gap-y-2 gap-x-3'>
                        <div
                            className={`bg-lime-500 hover:bg-lime-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(positiveMarkers) : null}>
                            <h4 className='flex items-center'>Positive Shops: &nbsp;{loading ? <DotSpinLoader /> : positiveMarkers ? positiveMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-red-500 hover:bg-red-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(negativeMarkers) : null}>
                            <h4 className='flex items-center'>Negative Shops: &nbsp;{loading ? <DotSpinLoader /> : negativeMarkers ? negativeMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-blue-500 hover:bg-blue-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBarShopClick(tempData) : null}>
                            <h4 className='flex items-center'>All Shops: &nbsp;{loading ? <DotSpinLoader /> : tempData ? tempData.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-gray-500 hover:bg-gray-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBorderShopClick(borderMarkers) : null}>
                            <h4 className='flex items-center'>Border Shops: &nbsp;{loading ? <DotSpinLoader /> : borderMarkers ? borderMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-amber-700 hover:bg-amber-600 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBarShopClick(barMarkers) : null}>
                            <h4 className='flex items-center'>Bar Shops: &nbsp;{loading ? <DotSpinLoader /> : barMarkers ? barMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-gray-400 hover:bg-gray-300 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleTopShopClick(topMarkers) : null}>
                            <h4 className='flex items-center'>{loading ? <DotSpinLoader /> : topMarkers ? `Top: ${topMarkers.filter(marker => marker.Growth_2024_2023 > 0).length} Lowest: ${topMarkers.filter(marker => marker.Growth_2024_2023 <= 0).length}` : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-yellow-500 hover:bg-yellow-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(officeMarkers) : null}>
                            <h4 className='flex items-center'>Show Offices: &nbsp;{loading ? <DotSpinLoader /> : officeMarkers ? officeMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-purple-600 hover:bg-purple-500 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(fl2fl3Markers) : null}>
                            <h4 className='flex items-center'>Fl2/Fl3: &nbsp;{loading ? <DotSpinLoader /> : fl2fl3Markers ? fl2fl3Markers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-gray-500 hover:bg-gray-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBorderShopClick(pilotMarkers) : null}>
                            <h4 className='flex items-center'>Pilot Shops: &nbsp;{loading ? <DotSpinLoader /> : pilotMarkers ? pilotMarkers.length : 'No data found'}</h4>
                        </div>
                    </div>
                    <div className="p-0 my-0">
                        <div className="flex-end ml-auto">
                            <KeywordSearchBox
                                type={`number`}
                                id="keywordsearch"
                                name="keywordsearch"
                                className='w-full h-8'
                                placeholder="--Search Shop Number--"
                                value={searchQuery}
                                onChange={handleMapSearch}
                                min="0"
                            />
                        </div>
                    </div>
                </div>
                <div className={`box-body p-0 ${styles.mapContainer}`} style={{ height: '100vh', position: 'relative' }}>
                    <LoadScript googleMapsApiKey={API_KEY}>
                        <GoogleMap
                            mapContainerStyle={containerStyle}
                            center={center}
                            zoom={8}
                            onTilesLoaded={() => setCenter(null)}
                            onLoad={(map) => {
                                mapRef.current = map;
                                loadFullTamilNaduData(map); // Load full Tamil Nadu data when the map is loaded
                            }}
                        >
                            {infoWindowData && infoWindowData.position && infoWindowData.content && (
                                <InfoWindowF
                                    position={infoWindowData.position}
                                    onCloseClick={() => setInfoWindowData(null)}
                                    options={{ disableAutoPan: false }}
                                >
                                    {infoWindowData.content.name !== null ?
                                        (<div>
                                            <div className="box">
                                                <div className="box-header flex">
                                                    <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white">
                                                        <strong>Shop Number: {infoWindowData.content.name} {infoWindowData.content.isBar ? (infoWindowData.content.isBorder ? '(Bar & Border Shop)' : '(Bar Shop)') : (infoWindowData.content.isBorder ? '(Border Shop)' : '')}</strong>
                                                    </h5>
                                                </div>
                                                <div className="box-body max-w-3/4">
                                                    Nearest Shops: <strong className='font-bold text-wrap'>{infoWindowData.content.nearestShops}</strong><br></br>
                                                    Growth(2023-2024): <strong className={`font-bold ${infoWindowData.content.Growth_2024_2023 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2024_2023}%</strong> <br></br>
                                                    Growth(2022-2023): <strong className={`font-bold ${infoWindowData.content.Growth_2023_2022 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2023_2022}%</strong> <br></br>
                                                    Growth(2021-2022): <strong className={`font-bold ${infoWindowData.content.Growth_2022_2021 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2022_2021}%</strong> <br></br>
                                                    District: <strong>{infoWindowData.content.district}</strong><br></br>
                                                    Taluk: <strong>{infoWindowData.content.taluka}</strong><br></br>
                                                    Address: <strong>{infoWindowData.content.address}</strong><br></br>
                                                    <div className='flex flex-wrap justify-start gap-y-2 gap-x-2'>
                                                        <div id={`multiColorButton-${infoWindowData.content.name}`}>
                                                            <MultiColorButton
                                                                id="chartPopUp"
                                                                label="View Sales Chart"
                                                                buttonColor="bg-blue-600 hover:bg-blue-500"
                                                                onClick={() => handleGrowthChartComponent(infoWindowData.content.name)}
                                                            />
                                                        </div>
                                                        <div id={`multiColorButton-${infoWindowData.content.name}-2`}>
                                                            <MultiColorButton
                                                                id="nearestShopButton"
                                                                label="Locate Nearest Shops"
                                                                buttonColor="bg-blue-600 hover:bg-blue-500"
                                                                onClick={() => handleNearestShopLocation(infoWindowData.content.name, infoWindowData.content.nearestShops)}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>) :
                                        <div className="box">
                                            <div className="box-header flex">
                                                <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white">
                                                    <strong>{infoWindowData.content.srmOffice ? infoWindowData.content.srmOffice : infoWindowData.content.dmOffice ? infoWindowData.content.dmOffice : infoWindowData.content.depotOffice ? infoWindowData.content.depotOffice : infoWindowData.content.fl2fl3 ? infoWindowData.content.fl2fl3 : null}</strong>
                                                </h5>
                                            </div>
                                        </div>
                                    }
                                </InfoWindowF>
                            )}
                        </GoogleMap>
                    </LoadScript>
                    {isModalOpen ? <div className='h-full'><GrowthChartComponent shopNo={shopnumber} onClose={handleCloseModal} /></div> : null}
                    {loading && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-40">
                            <div className="bg-white p-8 rounded-md border-none drop-shadow-lg">
                                <span className='font-bold'><div className={styles.mapLoader}></div><br></br>{`Loading...`}</span>
                            </div>
                        </div>
                    )}
                    {/* {mapData && !mapData.length && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-10">
                            <div className="bg-white p-8 rounded-md border-none drop-shadow-lg">
                                <span>{`No Shops Found`}</span>
                            </div>
                        </div>
                    )} */}
                </div>
            </div>
        </div>
    );
};

MapPage.layout = "Contentlayout";
export default MapPage;
