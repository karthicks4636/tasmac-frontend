// commonChartComponent.js
import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import axios, { all } from 'axios';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

const ChartComponent = ({ chartType, chartData }) => {
    const [series, setSeries] = useState([]);
    const [options, setOptions] = useState({});
    const [type, setType] = useState("");
    const [height, setHeight] = useState(320);
    const [specificColors, setSpecificColors] = useState(null);

    useEffect(() => {
        switch (chartType) {
            case "groupedBar":
            case "stackedBar":
            case "columnBar":
                setType("bar");
                break;

            case "multipleLine":
            case "continiousLine":
                setType("line");
                break;

            case "pie":
            case "donut":
                setType(chartType);
                setHeight(370);
                break;

            default:
                setType(chartType);
                break;
        }
        const fetchData = async () => {
            try {
                const allData = await chartData;
                const data = allData.chartData;
                // Map the labels to their corresponding colors from the JSON
                const labelColorMap = {
                    "SCOTCH WISKY-WINE": "#d9d9d9",
                    "VODKA": "#f7d655",
                    "WHISKY": "#d9a473",
                    "RUM": "#ffb3ec",
                    "BRANDY": "#b9ab92",
                    "GIN": "#8080ff",
                    "BEER": "#66ff66"
                };

                const predefinedColors = ["#008FFB", "#00E396", "#FEB019", "#FF4560", "#775DD0", "#33B2DF", "#546E7A", "#D4526E", "#13D8AA", "#A5978B", "#2B908F", "#F9A3A4", "#90EE7E", "#FA4443", "#69D2E7"];

                function getColorArray(series) {
                    const colorsArray = [];
                    let predefinedColorsIndex = 0;
                
                    series.forEach(seriesItem => {
                        let seriesName;
                
                            seriesName = seriesItem;
                
                        // console.log("seriesName",seriesName);
                        const color = labelColorMap[seriesName] || (predefinedColorsIndex < predefinedColors.length ? predefinedColors[predefinedColorsIndex] : undefined);
                        predefinedColorsIndex++;
                
                        colorsArray.push(color);
                    });
                
                    return colorsArray;
                };
                
                if(data.options.labels){
                    const newColors = getColorArray(data.options.labels);
                    setSpecificColors(newColors);
                }
                setSeries(data.series);
                // setOptions(data.options);
                setOptions({
                    ...data.options,
                    legend: {
                        ...data.options.legend,
                        show: true,
                        position: "bottom"
                    },
                    grid: {
                        ...data.options.grid,
                        show: true,
                        // borderColor: ['Transparent'],
                        position: 'back',
                    },
                    xaxis: {
                        ...data.options.xaxis,
                        labels: {
                            show: false,
                            rotate: -45,
                            rotateAlways: true,
                        }
                    },
                    colors: specificColors ? specificColors : predefinedColors
                });
            } catch (error) {
                console.error('Error fetching chart data:', error);
            }
        };

        fetchData();
    }, [chartType, type, specificColors]);

    // console.log("type:", type);
    return (
        // <ReactApexChart options={options} series={series} type={type} height={height} />
        type ? (
            <ReactApexChart options={options} series={series} type={type} height={height} />
        ) : (
            <p>Loading...</p> // or any other fallback UI when type is not set
        )
    );
};

export default ChartComponent;
