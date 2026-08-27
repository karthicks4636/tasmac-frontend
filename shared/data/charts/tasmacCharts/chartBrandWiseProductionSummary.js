// chartBrandWiseProductionSummary.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export class ChartBrandWiseProductionSummaryComponent extends Component {
    constructor(props) {
        super(props);

        this.state = {
            series: [],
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

    formatDate = (dateString) => {
        const options = { month: 'short', day: 'numeric' }; //  year: 'numeric',
        return new Date(dateString).toLocaleDateString(undefined, options);
    };

    fetchChartData = async () => {
        try {
            const jsonData = await this.props.parameter;

            // Extracting data for different series
            const totalProductionQuantitySeries = [];

            jsonData.forEach((data) => {
                console.log("t replace", data.mfgDate);
                const date = new Date(data.mfgDate);

                totalProductionQuantitySeries.push({
                    x: date,
                    y: parseFloat(data.totalProductionQuantity),
                });
            });

            this.setState({
                series: [
                    {
                        name: "Total Production Quantity",
                        data: totalProductionQuantitySeries,
                    },
                ],
                options: {
                    chart: {
                        height: 320,
                        type: "area",
                        zoom: { enabled: true },
                    },
                    dataLabels: { enabled: false },
                    legend: {
                        show: true,
                        position: 'top',
                    },
                    stroke: { curve: 'smooth', width: 2 },
                    grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
                    title: {
                        // text: "Monthwise Total Production Quantity",
                        align: "left",
                        style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
                    },
                    xaxis: {
                        type: 'datetime',
                        title: { text: "Manufacturing Date", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
                        labels: {
                            formatter: (value) => this.formatDate(value),
                            rotate: -45,
                            style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
                        },
                    },
                    yaxis: {
                        labels: {
                            show: true,
                            style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
                        },
                    },
                },
            });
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
                    type="area"
                />
            </div>
        );
    }
}
