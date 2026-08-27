import React, { useEffect, useState, useRef } from 'react';
import { GoogleMap, LoadScript, InfoWindowF } from '@react-google-maps/api';
import fetchSalesData from '@/shared/data/chartData/fetchSalesData';
import SalesDashboardFilter from '@/shared/filters/salesDashboardFilter';
import Seo from '@/shared/layout-components/seo/seo';
import { checkAndHandleSession } from "@/shared/auth/commonSessionAuth";
import styles from "@/styles/zoom.module.css";
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import DotSpinLoader from '@/shared/layout-components/loader/dotSpinner';
import GrowthChartComponent from '@/shared/mapComponents/growthChart';
import MultiColorButton from '@/component/multicolorButton';

const API_KEY = process.env.MAP_API_KEY;

const MapPage = () => {
    const [mapData, setMapData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [shopnumber, setShopnumber] = useState(null);
    const [positiveMarkers, setPositiveMarkers] = useState([]);
    const [negativeMarkers, setNegativeMarkers] = useState([]);
    const [borderMarkers, setBorderMarkers] = useState([]);
    const [barMarkers, setBarMarkers] = useState([]);
    const [tempData, setTempData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedTaluka, setSelectedTaluka] = useState(null);
    const [selectedDistrict, setSelectedDistrict] = useState(null);
    const [selectedMonth, setSelectedMonth] = useState(null);
    const [selectedRegion, setSelectedRegion] = useState({ regionId: 0, regionName: '' });
    const [infoWindowData, setInfoWindowData] = useState(null); // Changed initial state to null
    const defaultCenter = {
        lat: 11.1271,
        lng: 78.6569
    };
    const [center, setCenter] = useState(defaultCenter);

    const mapRef = useRef(null);

    useEffect(() => {
        checkAndHandleSession();
        if(selectedMonth){
            fetchAndAddMarkers();
        }
        setCenter(defaultCenter);
    }, [selectedTaluka, selectedDistrict, selectedRegion, selectedMonth]);

    async function fetchAndAddMarkers() {
        setLoading(true);
        const data = await fetchLocations(selectedTaluka, selectedDistrict, selectedRegion, selectedMonth);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setBorderMarkers(data.filter(marker => marker.isBorder === 1));
        setBarMarkers(data.filter(marker => marker.isBar === 1));
        setMapData(data);
        addMarkersToMap(mapRef.current, data); // Update markers directly
        setLoading(false);
    }

    async function fetchLocations(selectedTaluka, selectedDistrict, selectedRegion, selectedMonth) {
        const data = await fetchSalesData("dashboardReportArchive_8", selectedTaluka, selectedDistrict, selectedRegion, selectedMonth);
        const response = data.data[0];
        setTempData(response);
        return response;
    }

    const handleFilterChange = (values) => {
        if (
            selectedDistrict !== values.selectedDistrict ||
            selectedMonth !== values.selectedMonth ||
            selectedRegion !== values.selectedRegion ||
            selectedTaluka !== values.selectedTaluka
        ) {
            setSelectedDistrict(values.selectedDistrict);
            setSelectedMonth(values.selectedMonth);
            setSelectedRegion(values.selectedRegion);
            setSelectedTaluka(values.selectedTaluka);
        }
    };

    const handleMapSearch = (event) => {
        setSearchQuery(event.target.value);
        if (tempData) {
            const filteredData = event.target.value
                ? tempData.filter(item =>
                    item.name && item.name.toString() === event.target.value
                )
                : tempData;
            // item.name && item.name.toString().toLowerCase().startsWith(event.target.value.toLowerCase())

            setMapData(filteredData);
            addMarkersToMap(mapRef.current, filteredData); // Update markers directly
        } else {
            console.error("tempData does not exist.");
        }
    };

    const handleMarkerTypeClick = (data) => {
        setMapData(data);
        addMarkersToMap(mapRef.current, data); // Update markers directly
    };

    const handleBorderShopClick = (data) => {
        setMapData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        addMarkersToMap(mapRef.current, data); // Update markers directly
    };

    const handleBarShopClick = (data) => {
        setMapData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setBorderMarkers(data.filter(marker => marker.isBorder === 1));
        addMarkersToMap(mapRef.current, data); // Update markers directly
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
        // height: '600px'
        height: '100%'
    };

    const handleMarkerClick = (location) => {
        setInfoWindowData({
            position: { lat: Number(location.lat), lng: Number(location.lng) },
            content: location,
        });
    };

    function addMarkersToMap(mapInstance, locations) {
        if (!mapInstance) {
            console.error('Map instance is not available');
            return;
        }
        // Clear existing markers
        if (mapInstance.markers) {
            mapInstance.markers.forEach(marker => marker.setMap(null));
        }
        mapInstance.markers = [];

        locations.forEach(location => {
            const latLng = new window.google.maps.LatLng(Number(location.lat), Number(location.lng));
            const iconUrl = location.Growth_2024_2023 > 0
                ? 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'
                : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png';

            const marker = new window.google.maps.Marker({
                position: latLng,
                map: mapInstance,
                icon: iconUrl,
            });

            marker.addListener('click', () => handleMarkerClick(location));

            mapInstance.markers.push(marker);
        });
    }

    return (
        <div className={loading ? 'cursor-wait' : ''}>
            <Seo title="RV Shops Map" />
            <div className='mt-4'>
                <SalesDashboardFilter onFilterChange={handleFilterChange} />
            </div>
            <div
                className='box'
                style={{
                    border: "none",
                    boxShadow: "2px 2px 10px rgba(0, 0, 0, 0.15)",
                }}
            >
                <div className='box-header flex flex-wrap items-center justify-between'>
                    <div className='flex flex-wrap items-center justify-between'>
                        <div
                            className={`bg-lime-500 hover:bg-lime-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 mr-3 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(positiveMarkers) : null}>
                            <h4 className='flex items-center'>Positive Shops: &nbsp;{loading ? <DotSpinLoader /> : positiveMarkers ? positiveMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-red-500 hover:bg-red-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 mr-3 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(negativeMarkers) : null}>
                            <h4 className='flex items-center'>Negative Shops: &nbsp;{loading ? <DotSpinLoader /> : negativeMarkers ? negativeMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-blue-500 hover:bg-blue-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 mr-3 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBarShopClick(tempData) : null}>
                            <h4 className='flex items-center'>Total Shops: &nbsp;{loading ? <DotSpinLoader /> : tempData ? tempData.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-gray-500 hover:bg-gray-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 mr-3 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBorderShopClick(borderMarkers) : null}>
                            <h4 className='flex items-center'>Border Shops: &nbsp;{loading ? <DotSpinLoader /> : borderMarkers ? borderMarkers.length : 'No data found'}</h4>
                        </div>
                        <div
                            className={`bg-amber-700 hover:bg-amber-600 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 mr-3 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBarShopClick(barMarkers) : null}>
                            <h4 className='flex items-center'>Bar Shops: &nbsp;{loading ? <DotSpinLoader /> : barMarkers ? barMarkers.length : 'No data found'}</h4>
                        </div>
                    </div>
                    <div className="flex-end ml-auto">
                        <KeywordSearchBox
                            type={`number`}
                            id="keywordsearch"
                            name="keywordsearch"
                            className='w-full h-8'
                            placeholder="--Search Shop Number--"
                            value={searchQuery}
                            onChange={handleMapSearch}
                        />
                    </div>
                </div>
                <div className={`box-body p-0 ${styles.mapContainer}`} style={{ height: '100vh', position: 'relative' }}>
                    <LoadScript googleMapsApiKey={API_KEY}>
                        <GoogleMap
                            mapContainerStyle={containerStyle}
                            center={center}
                            zoom={8}
                            onTilesLoaded={() => setCenter(null)}
                            onLoad={(map) => (mapRef.current = map)}
                        >
                            {infoWindowData && infoWindowData.position && infoWindowData.content && (
                                <InfoWindowF
                                    position={infoWindowData.position}
                                    onCloseClick={() => setInfoWindowData(null)}
                                    options={{ disableAutoPan: false }}
                                >
                                    <div>
                                        <div className="box">
                                            <div className="box-header flex">
                                                <h5 className="box-title text-gray-600 dark:text-white dark:hover:text-white">
                                                    <strong>Shop Number: {infoWindowData.content.name} {infoWindowData.content.isBar ? (infoWindowData.content.isBorder ? '(Bar & Border Shop)' : '(Bar Shop)') : (infoWindowData.content.isBorder ? '(Border Shop)' : '')}</strong>
                                                </h5>
                                            </div>
                                            <div className="box-body">
                                                Nearest Shops: <strong className='font-bold'>{infoWindowData.content.nearestShops}</strong><br></br>
                                                Growth(2023-2024): <strong className={`font-bold ${infoWindowData.content.Growth_2024_2023 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2024_2023}%</strong> <br></br>
                                                Growth(2022-2023): <strong className={`font-bold ${infoWindowData.content.Growth_2023_2022 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2023_2022}%</strong> <br></br>
                                                Growth(2021-2022): <strong className={`font-bold ${infoWindowData.content.Growth_2022_2021 > 0 ? 'text-green-500' : 'text-red-500'}`}>{infoWindowData.content.Growth_2022_2021}%</strong> <br></br>
                                                District: <strong>{infoWindowData.content.district}</strong><br></br>
                                                Taluk: <strong>{infoWindowData.content.taluka}</strong><br></br>
                                                Address: <strong>{infoWindowData.content.address}</strong><br></br>
                                                <div id={`multiColorButton-${infoWindowData.content.name}`}>
                                                    <MultiColorButton
                                                        id="chartPopUp"
                                                        label="View Sales Chart"
                                                        buttonColor="bg-blue-600 hover:bg-blue-500"
                                                        onClick={() => handleGrowthChartComponent(infoWindowData.content.name)}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>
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
                    {mapData && !mapData.length && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-b-sm bg-gray-500 backdrop-blur-sm bg-opacity-75 z-10">
                            <div className="bg-white p-8 rounded-md border-none drop-shadow-lg">
                                <span>{`No Shops Found`}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

MapPage.layout = "Contentlayout";
export default MapPage;
