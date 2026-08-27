import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export class ChartCompanyAndProductHierarchyComponent extends Component {
    constructor(props) {
        super(props);

        const { parameter } = props;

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

    fetchChartData = async () => {
        try {
            const jsonData = await this.props.parameter;
            const dataArray = jsonData[2].JsonResult;

            const productData = dataArray; // JSON.parse(dataArray);

            if (productData.length > 0) {
                const series = [];

                const groupedData = {};
                productData.forEach((item) => {
                    if (!groupedData[item.CompanyName]) {
                        groupedData[item.CompanyName] = [];
                    }
                    groupedData[item.CompanyName].push({
                        ProductName: item.ProductName,
                        records: parseInt(item.records),
                    });
                });

                for (const companyName in groupedData) {
                    const companyData = groupedData[companyName];
                    series.push({
                        name: companyName,
                        data: companyData.map((item) => ({
                            x: `${companyName} - ${item.ProductName}`,
                            y: item.records,
                        })),
                    });
                }

                this.setState({
                    series: series,
                    options: {
                        chart: {
                            height: 320,
                            type: "treemap",
                        },
                        title: {
                            // text: "Company And Product Hierarchy",
                            align: "left",
                            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
                        },
                        plotOptions: {
                            treemap: {
                                distributed: true,
                                enableShades: true,
                            },
                        },
                        legend: {
                            show: false,
                        },
                        dataLabels: {
                            enabled: true,
                            formatter: function (val) {
                                return val.y;
                            },
                        },
                    },
                });
            } else {
                console.error("Error: productData is empty");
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
                    type="treemap"
                />
            </div>
        );
    }
}
