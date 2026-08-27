// chartMonthWiseEnaRsInboundOrders.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartMonthWiseEnaRsInboundOrdersComponent extends Component {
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

  fetchChartData = async () => {
    try {
      const jsonData = await this.props.parameter;

      // Extracting data for different series
      const inHandQuantitySeries = [];
      const receivedQuantitySeries = [];
      const totalQuantitySeries = [];

      jsonData.forEach((data) => {
        const date = new Date(data.monthWise);
        // const formattedDate = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;

        inHandQuantitySeries.push({
          x: data.monthWise,
          y: data.inHandQuantity,
        });

        receivedQuantitySeries.push({
          x: data.monthWise,
          y: data.receivedQuantity,
        });

        totalQuantitySeries.push({
          x: data.monthWise,
          y: data.totalQuantity,
        });
      });

      this.setState({
        series: [
          {
            name: "In Hand Quantity",
            data: inHandQuantitySeries,
          },
          {
            name: "Received Quantity",
            data: receivedQuantitySeries,
          },
          {
            name: "Total Quantity",
            data: totalQuantitySeries,
          },
        ],
        options: {
          chart: {
            height: 320,
            type: "line",
            zoom: { enabled: true },
          },
          dataLabels: { enabled: false },
          legend: {
            show: true,
            position: 'top',
          },
          stroke: { width: 2 },
          grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
          title: {
            // text: "Monthwise Quantity",
            align: "left",
            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
          },
          xaxis: {
            type: 'category',
            title: { text: "Month", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
            labels: {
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
          type="line"
        />
      </div>
    );
  }
}
