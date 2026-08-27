import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartCompanyDistributionComponent extends Component {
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
      const dataArray = jsonData[3].JsonResult;

      const responseData = dataArray; // JSON.parse(dataArray);

      if (responseData.length > 0) {

        const sortedData = responseData.sort((a, b) =>
        parseInt(a.records, 10) - parseInt(b.records, 10)
      );

        const series = sortedData.map((item) => parseInt(item.records, 10));
        const labels = sortedData.map((item) => item.companyName);

        this.setState({
          series: series,
          options: {
            chart: {
              height: 320,
              type: "donut",
            },
            labels: labels,
            legend: {
              show: false,
              position: "bottom",
            },
            title: {
              text: "‎", //Company Production Distribution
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
          type="donut"
        />
      </div>
    );
  }
}
