import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartMonthWiseUploadedDataComponent extends Component {
  constructor(props) {
    super(props);

    const { parameter } = props;

    this.state = {
      series: [{ name: "Total Count", data: [] }],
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
      const dataArray = jsonData[6].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      productData.sort((a, b) => {
        const [aMonth, aYear] = a.monthName.split("-");
        const [bMonth, bYear] = b.monthName.split("-");
        return new Date(`${aYear}-${aMonth}`).getTime() - new Date(`${bYear}-${bMonth}`).getTime();
      });
      
      const months = productData.map((item) => item.monthName);
      const seriesData = productData.map((item) => parseInt(item.TotalCount, 10));

      if (productData && months && seriesData) {
        this.setState({
          series: [{ name: "Production Count", data: seriesData }],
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
              bar: { horizontal: true, columnWidth: "55%", endingShape: "rounded",borderRadius: 2, distributed: true },
            },
            stroke: { show: true, width: 2, colors: ["transparent"] },
            grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
            title: {
              // text: "Monthly Wise Uploaded Data",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              categories: months,
              title: { text: "Uploaded Count", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
              labels: {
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
            yaxis: {
              labels: {
                show: true,
                style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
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
