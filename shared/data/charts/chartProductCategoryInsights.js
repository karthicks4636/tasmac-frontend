import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartProductCategoryInsightsComponent extends Component {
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
    // Check if jsonStorage prop has changed
    if (prevProps.parameter !== this.props.parameter) {
      this.fetchChartData();
    }
  }

  fetchChartData = async () => {
    try {
      const jsonData = await this.props.parameter;
      const dataArray = jsonData[0].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      if (productData.length > 0) {

        const sortedData = productData.sort((a, b) =>
        parseInt(a.total_count, 10) - parseInt(b.total_count, 10)
      );

        const series = sortedData.map((item) => parseInt(item.total_count, 10));

        const labels = sortedData.map((item) => item.productName);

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
              text: "‎ ", //Product Wise Production Data
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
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
          type="pie"
        />
      </div>
    );
  }
}
