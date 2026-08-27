import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export class ChartAcceptRejectComponent extends Component {
    constructor(props) {
        super(props);

        this.state = {
            series: [{ name: "Total Count", data: [] }],
            options: {},
        };
    }
    componentDidMount() {
        this.fetchChartData();
    }

    componentDidUpdate(prevProps) {
        if (prevProps.parameter !== this.props.parameter) {
            this.fetchChartData();
        }
    }

    fetchChartData = async () => {
        try {
            const jsonData = await this.props.parameter;
            const dataArray = jsonData[9].JsonResult;

            const productData = dataArray; // JSON.parse(dataArray);

            const categories = productData.map((item) => item.batchNo);
            const seriesData = productData.map(({ batchNo, ...rest }) => rest);

            const keyMappings = {
                // batchNo: "Batch Number",
                goodCount: "Good Count :",
                badCount: "Bad Count :",
                decommissionCount: "Decommission Count :",
                qaCount: "QA Count :",
            };

            const transposedData = seriesData.reduce((acc, curr) => {
                Object.keys(curr).forEach(key => {
                    if (!acc[key]) acc[key] = [];
                    acc[key].push(curr[key]);
                });
                return acc;
            }, {});

            if (transposedData && categories && seriesData) {
                this.setState({
                    series: Object.entries(transposedData).map(([key, values]) => ({ name: key, data: values })),
                    options: {
                        chart: {
                            height: 320,
                            type: "bar",
                            stacked: true,
                            toolbar: {  
                                show: true,
                                offsetX: 0,
                                offsetY: 0,
                                tools: {
                                  download: true,
                                  selection: true,
                                  zoom: true,
                                  zoomin: true,
                                  zoomout: true,
                                  pan: true,
                                  reset: true ,
                                },
                            },
                            // zoom: { enabled: true },
                        },
                        dataLabels: { enabled: false },
                        legend: {
                            show: false
                        },
                        plotOptions: {
                            bar: { horizontal: false, columnWidth: "55%", endingShape: "rounded", borderRadius: 2, distributed: false },
                        },
                        stroke: { show: true, width: 2, colors: ["transparent"] },
                        grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
                        title: {
                            // text: "Batch Accept/Reject",
                            align: "left",
                            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
                        },
                        xaxis: {
                            categories: categories,
                            title: { text: "← Batches →", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
                            labels: {
                                show: false,
                                style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
                            },
                        },
                        yaxis: {
                            labels: {
                                show: true,
                                style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
                                formatter: function (value) {
                                    if (value === 0 || value < 1000) return value;
                                    const abbreviations = ['K', 'M', 'B', 'T'];
                                    const order = Math.floor(Math.log10(value) / 3);
                                    const abbreviation = abbreviations[order - 1];
                                    return value / Math.pow(1000, order) + abbreviation;
                                },
                            },
                        },
                        tooltip: {
                            shared: true,
                            intersect: false,
                            followCursor: true,
                            y: {
                                title:{
                                    formatter: function (val) {
                                        const formattedKeys = keyMappings[val];
                                        if (formattedKeys) {
                                            return formattedKeys;
                                        } else {
                                            return val;
                                        }
                                    }
                                }
                            },
                        },
                    },
                });
            } else {
                console.error("Error: productData is null or undefined");
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        }
    };
    render() {
        return (
            <div>
                <ReactApexChart
                    height={320}
                    options={this.state.options}
                    series={this.state.series}
                    type="bar"
                />
            </div>
        );
    }
}