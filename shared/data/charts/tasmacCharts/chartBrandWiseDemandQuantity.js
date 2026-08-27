// chartBrandWiseDemandQuantity.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartBrandWiseDemandQuantityComponent extends Component {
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
    // Check if jsonStorage prop has changed
    if (prevProps.parameter !== this.props.parameter) {
      this.fetchChartData();
    }
  }

  // Function to generate a random color
  getRandomColor = () => {
    const letters = "0123456789ABCDEF";
    let color = "#";
    for (let i = 0; i < 6; i++) {
      color += letters[Math.floor(Math.random() * 16)];
    }
    return color;
  };

  fetchChartData = async () => {
    try {
      const jsonData = await this.props.parameter;

      if (jsonData.length > 0) {
        const series = jsonData.map((item) => parseInt(item.noOfDemandOrder));
        const labels = jsonData.map((item) => item.brandName);

        // Generate random colors for each data point
        const colors = jsonData.map(() => this.getRandomColor());

        this.setState({
          series: series,
          options: {
            chart: {
              // height: 320,
              type: "donut",
            },
            labels: labels,
            legend: {
              show: true,
              position: "bottom",
            },
            title: {
              text: "‎",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            // Set the colors for the chart
            colors: colors,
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
          // style={{ width: '100%', height: '100%' }}
          height={370}
          options={this.state.options}
          series={this.state.series}
          type="donut"
        />
      </div>
    );
  }
}
