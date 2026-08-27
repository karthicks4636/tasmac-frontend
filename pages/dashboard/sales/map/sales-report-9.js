import React, { useEffect, useState, useRef } from "react";
import { useRouter } from "next/router";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import fetchDynamicData from '@/shared/fetch-apis/fetch-dynamic-api/fetchDynamicData';
import GenericDropdown from '@/component/generic-dropdown/generic-dropdown';
import SalesDashboardFilterDate from "@/shared/filters/salesDashboardFilter-date";
import fetchSalesData from '@/shared/data/chartData/fetchSalesData';
import styles from "@/styles/zoom.module.css";
import MultiColorButton from "@/component/multicolorButton";
import DotSpinLoader from '@/shared/layout-components/loader/dotSpinner';
import KeywordSearchBox from '@/shared/layout-components/input-box/keywordSearch';
import ReplyIcon from '@mui/icons-material/Reply';
import GrowthChartComponent from '@/shared/mapComponents/growthChart';

const TamilNaduMap = () => {
    const router = useRouter();
    const [selectedRegion, setSelectedRegion] = useState(0);
    const [selectedDistrict, setSelectedDistrict] = useState(0);
    const [selectedTaluka, setSelectedTaluka] = useState(0);
    const [startDate, setStartDate] = useState();
    const [endDate, setEndDate] = useState();
    const [loading, setLoading] = useState(false);
    const [shopData, setShopData] = useState([]);
    const [tempData, setTempData] = useState([]);

    const [positiveMarkers, setPositiveMarkers] = useState([]);
    const [negativeMarkers, setNegativeMarkers] = useState([]);
    const [borderMarkers, setBorderMarkers] = useState([]);
    const [pilotMarkers, setPilotMarkers] = useState([]);
    const [barMarkers, setBarMarkers] = useState([]);
    const [topMarkers, setTopMarkers] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [shopnumber, setShopnumber] = useState(null);

    const mapRef = useRef(null);
    const geoJsonLayerRef = useRef(null);
    const selectedDistrictLayerRef = useRef(null);
    const shopMarkersRef = useRef(null);
    const shopLabelsRef = useRef([]);

    useEffect(() => {
        if (typeof window !== "undefined" && !mapRef.current) {
            import("leaflet").then((L) => {
                const mapContainer = document.getElementById("map");
                if (mapContainer && !mapContainer._leaflet_id) {
                    const map = L.map(mapContainer).setView([11.1271, 78.6569], 8);

                    const wmsUrl = 'https://bhuvan-wms.cra.in/bhuvan/web/bhuvan-wms?service=WMS&version=1.1.1&request=GetMap&layers=bhbhuvan:Standard_India&styles=&srs=EPSG:4326&format=image/png';

                    // Add ISRO Bhuvan WMS layer with proper bbox, width, and height calculation
                    L.tileLayer.wms(wmsUrl, {
                        attribution: 'Map data &copy; <a href="#"><strong>Designed & Developed by Propix Technologies Pvt. Ltd.</strong></a>',
                        layers: 'bhbhuvan:Standard_India',
                        transparent: true,
                        zoom: 10,
                        minZoom: 5,
                        maxZoom: 19,
                        bounds: [[6.4625, 68.1766], [35.0, 97.4026]],  // Set bounds for India (adjust as needed)
                        format: 'image/png',
                        crs: L.CRS.EPSG4326,
                        tileSize: 256,
                        updateWhenIdle: true,
                    }).addTo(map);

                    mapRef.current = map;
                    loadFullTamilNaduData(L, map);
                }
            });
        }
    }, []);

    const loadFullTamilNaduData = (L, map) => {
        fetch("https://dashboard-api.tasmace2e.in/geo-json/tamilnadu/")
            .then(response => response.json())
            .then(data => {
                if (geoJsonLayerRef.current) {
                    map.removeLayer(geoJsonLayerRef.current);
                }

                const labelMarkers = []; // Store label markers for easy removal
                geoJsonLayerRef.current = L.geoJSON(data, {
                    filter: feature => feature.properties.NAME_1 === "Tamil Nadu",
                    style: feature => ({
                        fillColor: "#fde9e9", // cbd5e1
                        weight: 2,
                        color: "#1E293B", // Tailwind gray-800 (Border)
                        dashArray: "3", // Dashed border for aesthetics
                        fillOpacity: 0.5, // Semi-transparent fill
                    }),
                    onEachFeature: (feature, layer) => {
                        const centroid = layer.getBounds().getCenter();

                        // Create district label (hidden initially)
                        const labelMarker = L.marker(centroid, {
                            icon: L.divIcon({
                                className: "hidden-label", // Initially hidden
                                html: `<div style="
                                    display: inline-block;
                                    background: rgba(255, 255, 255, 0.9);
                                    padding: 6px 12px;
                                    border-radius: 8px;
                                    font-size: 14px;
                                    font-weight: bold;
                                    color: #1E293B;
                                    box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.2);
                                    text-align: center;
                                    white-space: nowrap;
                                ">${feature.properties.NAME_2}</div>`,
                                iconSize: null, // Auto-size based on text
                            }),
                        });

                        labelMarkers.push(labelMarker); // Store for later removal

                        // L.marker(centroid, {
                        //     icon: L.divIcon({
                        //         className: "",
                        //         html: `<div style="
                        //             display: inline-block;
                        //             background: rgba(255, 255, 255, 0.8);
                        //             padding: 6px 12px;
                        //             border-radius: 8px;
                        //             min-width: fit-content;
                        //             flex: 1;
                        //             font-size: 14px;
                        //             font-weight: bold;
                        //             color: #1E293B; /* Tailwind gray-800 */
                        //             box-shadow: 0px 2px 6px rgba(0, 0, 0, 0.2);
                        //         ">${feature.properties.NAME_2}</div>`,
                        //         iconSize: [100, 40],
                        //     }),
                        // }).addTo(map);

                        // Add hover and click effects
                        layer.on({
                            mouseover: (e) => {
                                e.target.setStyle({
                                    weight: 3,
                                    color: "#0F172A", // Tailwind gray-900 (Darker border)
                                    fillOpacity: 0.8, // Full opacity on hover
                                });
                            },
                            mouseout: (e) => {
                                geoJsonLayerRef.current.resetStyle(e.target);
                            },
                            click: () => {
                                layer.bindPopup(
                                    `<div style="
                                        padding: 8px 12px;
                                        font-size: 16px;
                                        font-weight: bold;
                                        color: #0F172A; /* Tailwind gray-900 */
                                    ">District: ${feature.properties.NAME_2}</div>`
                                ).openPopup();
                            },
                        });

                        // Handle zoom-based label visibility
                        // map.on("zoomend", () => {
                        //     const zoomLevel = map.getZoom();
                        //     if (zoomLevel >= 2) {
                        //         // Show labels when zoom is 8 or higher
                        //         labelMarkers.forEach(marker => marker.addTo(map));
                        //     } else {
                        //         // Remove labels when zooming out
                        //         labelMarkers.forEach(marker => map.removeLayer(marker));
                        //     }
                        // });
                        // Function to update label visibility based on zoom
                        const updateLabelsVisibility = () => {
                            const zoomLevel = map.getZoom();

                            if (zoomLevel >= 8) {
                                // Show labels only if they are not already on the map
                                labelMarkers.forEach(marker => {
                                    if (!map.hasLayer(marker)) {
                                        map.addLayer(marker);
                                    }
                                });
                            } else {
                                // Hide labels only if they are currently on the map
                                labelMarkers.forEach(marker => {
                                    if (map.hasLayer(marker)) {
                                        map.removeLayer(marker);
                                    }
                                });
                            }
                        };

                        // Listen for zoom changes and update label visibility
                        map.on("zoomend", updateLabelsVisibility);

                        // Ensure labels are correctly set on page load
                        updateLabelsVisibility();
                    },
                }).addTo(map);
            })
            .catch(error => console.error("Error loading full Tamil Nadu data:", error));
    };

    const updateShopMarkers = (L, map) => {
        if (!map || !map.eachLayer || typeof map.addLayer !== "function") {
            console.error("Leaflet map instance is not valid or not initialized yet.");
            return;
        }

        // ❌ Remove previous labels
        if (shopLabelsRef.current.length > 0) {
            shopLabelsRef.current.forEach(label => {
                if (map.hasLayer(label)) {
                    map.removeLayer(label);
                }
            });
        }
        shopLabelsRef.current = []; // ✅ Clear the stored labels

        // ❌ Remove previous markers
        if (shopMarkersRef.current) {
            shopMarkersRef.current.clearLayers();
            map.removeLayer(shopMarkersRef.current);
        }

        if (!shopData || shopData.length === 0) {
            console.warn("No shop data available.");
            return;
        }

        const newShopMarkers = L.layerGroup();
        const newShopLabels = []; // ✅ Track new labels

        shopData.forEach(shop => {
            const isPositive = shop.Growth_2024_2023 > 0;
            const circleColor = isPositive ? '#30d63b' : '#fb3838';

            // ✅ Create circle marker
            const marker = L.circleMarker([shop.lat, shop.lng], {
                color: circleColor,
                fillColor: circleColor,
                fillOpacity: 1,
                stroke: false,
                radius: 4
            });

            marker.addTo(newShopMarkers);

            // ✅ Create label marker
            const labelMarker = L.marker([shop.lat, shop.lng], {
                icon: L.divIcon({
                    className: "shop-label",
                    html: `<div style="
                        display: inline-block;
                        background: rgba(255, 255, 255, 0.9);
                        padding: 4px 8px;
                        border-radius: 6px;
                        font-size: 12px;
                        font-weight: bold;
                        color: #1E293B;
                        box-shadow: 0px 2px 4px rgba(0, 0, 0, 0.2);
                        text-align: center;
                        white-space: nowrap;
                    ">${shop.name}</div>`,
                    iconSize: null
                }),
            });

            newShopLabels.push(labelMarker);

            // ✅ Bind Popup to Marker
            const popupContent = `
                <div class="box-body max-w-3/4">
                    <strong>Nearest Shops:</strong> ${shop.nearestShops} <br>
                    <strong>Growth (2023-2024):</strong> 
                    <span style="font-weight: bold; color: ${shop.Growth_2024_2023 > 0 ? 'green' : 'red'};">
                        ${shop.Growth_2024_2023}%
                    </span> <br>
                    <strong>Growth (2022-2023):</strong> 
                    <span style="font-weight: bold; color: ${shop.Growth_2023_2022 > 0 ? 'green' : 'red'};">
                        ${shop.Growth_2023_2022}%
                    </span> <br>
                    <strong>Growth (2021-2022):</strong> 
                    <span style="font-weight: bold; color: ${shop.Growth_2022_2021 > 0 ? 'green' : 'red'};">
                        ${shop.Growth_2022_2021}%
                    </span> <br>
                    <strong>District:</strong> ${shop.district} <br>
                    <strong>Taluk:</strong> ${shop.taluka} <br>
                    <strong>Address:</strong> ${shop.address} <br>
                    <div class="flex flex-wrap justify-start gap-y-2 gap-x-2">
                        <button id="chartPopUp-${shop.name}" 
                            class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-1 px-2 rounded">
                            View Sales Chart
                        </button>
                        <button id="nearestShopButton-${shop.name}" 
                            class="bg-blue-600 hover:bg-blue-500 text-white font-bold py-1 px-2 rounded">
                            Locate Nearest Shops
                        </button>
                    </div>
                </div>
            `;
        
            marker.bindPopup(popupContent);
        
            // ✅ Add event listener when popup opens
            marker.on("popupopen", () => {
                document
                    .getElementById(`chartPopUp-${shop.name}`)
                    ?.addEventListener("click", () => handleGrowthChartComponent(shop.name));
        
                document
                    .getElementById(`nearestShopButton-${shop.name}`)
                    ?.addEventListener("click", () => handleNearestShopLocation(shop.name, shop.nearestShops));
            });
        });

        newShopMarkers.addTo(map);
        shopMarkersRef.current = newShopMarkers; // ✅ Store markers in ref
        shopLabelsRef.current = newShopLabels; // ✅ Store labels in ref

        // ✅ Function to update label visibility based on zoom & viewport
        const updateLabelsVisibility = () => {
            const zoomLevel = map.getZoom();
            const bounds = map.getBounds();

            if (zoomLevel > 10) {
                shopLabelsRef.current.forEach(label => {
                    const { lat, lng } = label.getLatLng();
                    if (bounds.contains([lat, lng])) {
                        if (!map.hasLayer(label)) {
                            map.addLayer(label);
                        }
                    } else {
                        map.removeLayer(label);
                    }
                });
            } else {
                shopLabelsRef.current.forEach(label => {
                    if (map.hasLayer(label)) {
                        map.removeLayer(label);
                    }
                });
            }
        };

        updateLabelsVisibility();
        map.off("zoomend moveend", updateLabelsVisibility);
        map.on("zoomend moveend", updateLabelsVisibility);
    };

    const loadDistrictData = (L, map, district) => {
        console.log(`Loading district data:`, district);
        // Define a new geoJsonLayer variable if it is not already defined
        // let geoJsonLayer = L.layerGroup().addTo(map);
        const colorJson = {
            Thoothukudi: '#ff6347', // Example color for Thoothukudi
            Ariyalur: '#32cd32',      // Example color for Vellore
            Thiruvarur: '#1e90ff',      // Example color for Madurai
            // Add other districts here as needed
        };

        const districtRename = district?.replace(/ North| South| East| West| Central/g, "");
        console.log(`Loading districtRename data:`, districtRename);

        // Remove only the selected district layer, keeping full Tamil Nadu data intact
        if (selectedDistrictLayerRef.current) {
            map.removeLayer(selectedDistrictLayerRef.current);
            selectedDistrictLayerRef.current = null;
        }

        // Fetch district data
        fetch(`https://dashboard-api.tasmace2e.in/geo-json/tamilnadu/district?district=${districtRename}`)
            .then(response => response.json())
            .then(data => {

                if (data.features && data.features.length > 0) {
                    selectedDistrictLayerRef.current = L.geoJSON(data, {
                        filter: feature => feature.properties.NAME_1 === "Tamil Nadu",
                        style: feature => {
                            const districtName = feature.properties.NAME_2;
                            const color = feature.properties.NAME_2 === districtRename ? 'yellow' : '#fde9e9';
                            return {
                                fillColor: color,
                                weight: 2,
                                color: 'black',
                                dashArray: "2", // Dashed border for aesthetics
                                fillOpacity: 0.6
                            };
                        },
                        // onEachFeature: (feature, layer) => {
                        //     const centroid = layer.getBounds().getCenter();
                        //     L.marker(centroid, {
                        //         icon: L.divIcon({
                        //             className: 'district-name-label',
                        //             html: feature.properties.NAME_2,
                        //             iconSize: [100, 40]
                        //         })
                        //     }).addTo(map);
                        //     layer.bindPopup(`<b>District:</b> ${feature.properties.NAME_2}`)
                        //         .bindTooltip(feature.properties.NAME_2, {
                        //             permanent: false,
                        //             direction: 'center'
                        //         });
                        // }
                    }).addTo(map);

                    // Center the map on the district if "data.center" or something similar is returned
                    if (data.center && Object.keys(data.center).length > 0) {
                        map.setView([data.center.lat, data.center.lng], data.zoom || 8);
                    } else {
                        const coordinates = data.features[0].geometry.coordinates[0];

                        if (coordinates.length > 0) {
                            // Calculate centroid
                            let sumLat = 0, sumLng = 0;
                            coordinates.forEach(([lng, lat]) => {
                                sumLat += lat;
                                sumLng += lng;
                            });

                            const centerLat = sumLat / coordinates.length;
                            const centerLng = sumLng / coordinates.length;

                            // Find closest point to centroid
                            let closestPoint = coordinates[0];
                            let minDistance = Infinity;

                            coordinates.forEach(([lng, lat]) => {
                                const distance = Math.sqrt((lat - centerLat) ** 2 + (lng - centerLng) ** 2);
                                if (distance < minDistance) {
                                    minDistance = distance;
                                    closestPoint = [lng, lat];
                                }
                            });

                            // Set map view to the closest center point
                            map.setView([closestPoint[1], closestPoint[0]], data.zoom || 10);
                        } else {
                            console.warn("No coordinates found.");
                        }
                    }
                } else {
                    if (district !== "All District") {
                        // alert('District not found');
                    }
                }
            })
            .catch(error => {
                console.error("Error loading district data:", error);
                // alert("Failed to load district data");
            });
    };

    // Call loadDistrictData when district is selected
    useEffect(() => {
        if (selectedDistrict?.districtName && mapRef.current) {
            loadDistrictData(L, mapRef.current, selectedDistrict.districtName);
        }
    }, [selectedDistrict]);

    useEffect(() => {
        if (selectedTaluka &&
            selectedDistrict &&
            selectedRegion &&
            startDate !== null && startDate !== undefined &&
            endDate !== null && endDate !== undefined
        ) {
            setLoading(true);
            fetchSalesData("dashboardReportArchive_8", selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate)
                .then(async (data) => {
                    console.log("fetchSalesData:", data);

                    setPositiveMarkers(data?.data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 > 0));
                    setNegativeMarkers(data?.data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 <= 0));
                    setBorderMarkers(data?.data.filter(marker => marker.isBorder === 1));
                    setPilotMarkers(data?.data.filter(marker => marker.isPilotShop === 1));
                    setBarMarkers(data?.data.filter(marker => marker.isBar === 1));
                    setTopMarkers([
                        ...data?.data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
                        ...data?.data.filter(marker => marker.Growth_2024_2023 != null && marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
                    ]);
                    setTempData(data?.data.filter(marker => marker.Growth_2024_2023 != null));
                    setShopData(data?.data.filter(shop => shop.Growth_2024_2023 !== null) || []);

                    setTimeout(() => setLoading(false), 0);
                })
                .catch(err => {
                    console.error('Error fetching shop data:', err);
                    setLoading(false);
                });
            // .finally(() => setLoading(false));
        }
    }, [selectedTaluka, selectedDistrict, selectedRegion, startDate, endDate]);

    // Update markers when shopData changes
    useEffect(() => {
        if (typeof L !== "undefined" && mapRef.current) {
            updateShopMarkers(L, mapRef.current);
        }
    }, [shopData]);

    const handleFilterChange = (values) => {
        console.log("values:", values);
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
        }
    };

    const handleMarkerTypeClick = (data) => {
        setShopData(data);
    };

    const handleBorderShopClick = (data) => {
        setShopData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setTopMarkers([
            ...data.filter(marker => marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
            ...data.filter(marker => marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
        ]);
    };

    const handleBarShopClick = (data) => {
        setShopData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
        setBorderMarkers(data.filter(marker => marker.isBorder === 1));
        setTopMarkers([
            ...data.filter(marker => marker.Growth_2024_2023 > 0).sort((a, b) => b.Growth_2024_2023 - a.Growth_2024_2023).slice(0, 10),
            ...data.filter(marker => marker.Growth_2024_2023 < 0).sort((a, b) => a.Growth_2024_2023 - b.Growth_2024_2023).slice(0, 10)
        ]);
    };

    const handleTopShopClick = (data) => {
        setShopData(data);
        setPositiveMarkers(data.filter(marker => marker.Growth_2024_2023 > 0));
        setNegativeMarkers(data.filter(marker => marker.Growth_2024_2023 <= 0));
    };

    const resetMapCenter = (L, map, lat, lng, zoomLevel = 12) => {
        if (lat && lng) {
            map.setView([lat, lng], zoomLevel);
        } else {
            console.warn("Invalid coordinates provided for map centering.");
        }
    };

    const handleMapSearch = (event) => {
        setSearchQuery(event.target.value);
        if (tempData) {
            // Filter the data based on the search query
            const filteredData = event.target.value
                ? tempData.filter(item => item.name && item.name.toString() === event.target.value)
                : tempData;

            // Set the map center if a matching item is found
            const matchingItem = tempData.find(item => item.name && item.name.toString() === event.target.value);
            if (matchingItem && mapRef.current) {
                resetMapCenter(L, mapRef.current, parseFloat(matchingItem.lat), parseFloat(matchingItem.lng));
            }

            // Update the map data and markers
            setShopData(filteredData);
        } else {
            console.error("tempData does not exist.");
        }
    };

    const handleGrowthChartComponent = (data) => {
        setShopnumber(data);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setShopnumber(null);
    };

    const handleNearestShopLocation = (mainShop, nearestShops) => {
        if (tempData) {
            // Convert mainShop to an integer
            const mainShopNumber = parseInt(mainShop, 10);

            // Split nearestShops into an array of numbers
            const nearestShopArray = nearestShops.split(',').map(shop => parseInt(shop.trim(), 10));

            // Filter the data based on mainShop and nearestShops
            const filteredData = tempData.filter(item => {
                const itemName = parseInt(item.name, 10);
                return itemName === mainShopNumber || nearestShopArray.includes(itemName);
            });

            // Set the map center if a matching item is found
            const matchingItem = filteredData.find(item => parseInt(item.name, 10) === mainShopNumber);
            if (matchingItem) {
                resetMapCenter(L, mapRef.current, parseFloat(matchingItem.lat), parseFloat(matchingItem.lng));
            }

            // Update the map data and markers
            setShopData(filteredData);
            // addMarkersToMap(mapRef.current, filteredData); // Update markers directly
            // setInfoWindowData(null);
        } else {
            console.error("tempData does not exist.");
        }
    };

    return (
        <div className="p-4">

            <div className="box">
                <div className="box-header flex justify-between items-center pb-2">
                    <h3 className="flex items-center text-lg font-bold select-none">RV Shops Performance: Positive vs. Negative Insights</h3>
                    <MultiColorButton
                        id="toggle-button"
                        label="Back to Dashboard"
                        buttonColor="bg-blue-500 hover:bg-blue-400 min-w-32 w-auto min-h-9"
                        onClick={() => router.push("/dashboard/sales/dashboard/overall-dashboard")}
                        icon={<ReplyIcon />}
                    />
                </div>
                <div className="box-header p-0">
                    <SalesDashboardFilterDate
                        onFilterChange={handleFilterChange}
                        loading={loading}
                    />
                </div>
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
                        {/* <div
                            className={`bg-yellow-500 hover:bg-yellow-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(officeMarkers) : null}>
                            <h4 className='flex items-center'>Show Offices: &nbsp;{loading ? <DotSpinLoader /> : officeMarkers ? officeMarkers.length : 'No data found'}</h4>
                        </div> */}
                        {/* <div
                            className={`bg-purple-600 hover:bg-purple-500 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleMarkerTypeClick(fl2fl3Markers) : null}>
                            <h4 className='flex items-center'>Fl2/Fl3: &nbsp;{loading ? <DotSpinLoader /> : fl2fl3Markers ? fl2fl3Markers.length : 'No data found'}</h4>
                        </div> */}
                        {/* <div
                            className={`bg-gray-500 hover:bg-gray-400 hover:scale-105 rounded-md text-white font-bold drop-shadow-lg p-4 select-none active:scale-90 duration-200 ${loading ? 'cursor-wait' : 'cursor-pointer'}`}
                            onClick={!loading ? () => handleBorderShopClick(pilotMarkers) : null}>
                            <h4 className='flex items-center'>Pilot Shops: &nbsp;{loading ? <DotSpinLoader /> : pilotMarkers ? pilotMarkers.length : 'No data found'}</h4>
                        </div> */}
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
                                min="0" // This will restrict the input to positive numbers
                            />
                        </div>
                    </div>
                </div>
                {isModalOpen ? <div className='h-full'><GrowthChartComponent shopNo={shopnumber} onClose={handleCloseModal} /></div> : null}
                <div className="relative box-body rounded-md bg-white p-4 drop-shadow-lg">
                    <div id="map" className="mt-4 rounded-md" style={{ height: "600px", width: "100%", backgroundColor: "white" }}></div>

                    {loading && (
                        <div className="absolute inset-0 flex items-center justify-center rounded-md bg-gray-500 backdrop-blur-sm bg-opacity-75 z-40">
                            <div className="bg-white p-8 rounded-md border-none drop-shadow-lg">
                                <span className='font-bold'><div className={styles.mapLoader}></div><br></br>{`Loading...`}</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TamilNaduMap;
