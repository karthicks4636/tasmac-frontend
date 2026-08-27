import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartProductionWiseUploadedCountComponent extends Component {
  constructor(props) {
    super(props);

    // const { parameter } = props;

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
      const dataArray = jsonData[0].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      const sortedData = productData.sort((a, b) =>
      parseInt(b.total_count, 10) - parseInt(a.total_count, 10)
    );

      const categories = sortedData.map((item) => item.productName);
      const seriesData = sortedData.map((item) => parseInt(item.total_count, 10));

      if (productData && categories && seriesData) {
        this.setState({
          series: [{ name: "Total Count", data: seriesData }],
          options: {
            chart: {
              height: 320,
              type: "bar",
              zoom: { enabled: true },
            },
            dataLabels: { enabled: false },
            legend: {
              show: false
            },
            plotOptions: {
              bar: { horizontal: false, columnWidth: "55%", endingShape: "rounded",borderRadius: 2, distributed: true },
            },
            stroke: { show: true, width: 2, colors: ["transparent"] },
            grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
            title: {
              // text: "Product Wise Uploaded Count",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              categories: categories,
              title: { text: "Products", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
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