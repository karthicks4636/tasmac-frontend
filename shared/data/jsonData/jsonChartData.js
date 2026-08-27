import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
    ssr: false,
});

export class TestProductCategoryInsightsComponent extends Component {
    constructor(props) {
        super(props);

        const { parameter } = this.props;

        this.state = {
            series: [],
            options: {},
        };
    }

    componentDidMount() {
        this.fetchChartData();
    }

    fetchChartData = async () => {
        try {
            const jsonData = await this.props.parameter;
            const productData = jsonData[0].JsonResult;

            let series = [];
            let labels = [];

            const dataArray = JSON.parse(productData);

            if (dataArray.length > 0) {

                const series = dataArray.map((item) => (item.total_count !== undefined ? item.total_count : 0));
                console.log('series:', series);
                // const series = dataArray.map((item) => {
                //     const count = item.total_count !== undefined ? item.total_count : 0;
                //     console.log('count:', count);
                //     return count;
                // });

                const labels = dataArray.map((item) => item.productName);

                this.setState({
                    series: series,
                    options: {
                        chart: {
                            height: 320,
                            type: "pie",
                        },
                        labels: labels,
                        legend: {
                            show: false,
                            position: "bottom",
                        },
                        title: {
                            text: "Product Wise Production Data",
                            align: "left",
                            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
                        },
                    },
                });
            } else {
                console.error("Error: dataArray is empty", series);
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
                    type="pie"
                />
            </div>
        );
    }
}
