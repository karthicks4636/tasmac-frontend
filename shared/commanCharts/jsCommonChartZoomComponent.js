import React, { useState, useEffect } from 'react';
import { Bar, Line, Pie, Doughnut } from 'react-chartjs-2';
import 'chart.js/auto';
import { Chart } from 'chart.js';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import axios from 'axios';
import { transformFunctions } from './chartFunctions/indexChartFunction';

// Register ChartDataLabels plugin
Chart.register(ChartDataLabels);

const ChartComponent = ({ chartType, chartData }) => {
    const [data, setData] = useState(null);
    const [type, setType] = useState("");
    const [options, setOptions] = useState({});
    const [height, setHeight] = useState(320);

    useEffect(() => {
        try {
            switch (chartType) {
                case "groupedBar":
                case "stackedBar":
                case "bar":
                case "columnBar":
                    setType("bar");
                    break;

                case "multipleLine":
                case "continiousLine":
                case "line":
                    setType("line");
                    break;

                case "pie":
                case "donut":
                    setType(chartType);
                    // setHeight(370);
                    break;

                default:
                    setType(chartType);
                    break;
            }
        } catch (error) {
            console.error('Error setting chart type:', error);
        }

        const fetchData = async () => {
            try {
                const allData = await chartData;

                let transformedData;
                if (transformFunctions[chartType]) {
                    transformedData = transformFunctions[chartType](allData.data);

                    const data = transformedData.chartData;
                    console.log("chartdata:", data);

                    if (!data || !data.options) {
                        throw new Error('Incomplete chart data received');
                    }

                    setData({
                        labels: data.data.labels,
                        datasets: data.data.datasets,
                    });

                    setOptions({
                        ...data.options,
                        // indexAxis: chartType === "jsColumnBar" ? 'y' : 'x',
                    });
                } else {
                    console.error('No transformation function available for chart type:', chartType);
                }
            } catch (error) {
                console.error('Error fetching chart data:', error);
            }
        };

        fetchData();
    }, [chartType, type]);

    const ChartComponentType = () => {
        if (!type || !data) {
            return <p>Loading...</p>; // or any other fallback UI when type is not set
        }

        try {
            switch (type) {
                case "bar":
                    return <Bar data={data} options={options} height={height} />;
                case "line":
                    return <Line data={data} options={options} height={height} />;
                case "pie":
                    return <Pie data={data} options={options} height={height} />;
                case "donut":
                    return <Doughnut data={data} options={options} height={height} />;
                case "area":
                    return <Line data={data} options={options} height={height} />;
                default:
                    return <p>Unsupported chart type</p>;
            }
        } catch (error) {
            console.error('Error rendering chart:', error);
            return <p>Error rendering chart</p>;
        }
    };

    return <ChartComponentType />;
};

export default ChartComponent;
