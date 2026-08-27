import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartBatchWiseProductionDataComponent extends Component {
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
      const dataArray = jsonData[1].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      if (productData.length > 0) {
        const series = productData.map((item) => ({
          y: parseInt(item.TotalCount, 10),
          x: item.BatchNo,
        }));

        this.setState({
          series: [
            {
              name: "Records",
              data: series,
            },
          ],
          options: {
            chart: {
              height: 320,
              type: "scatter",
              zoom: { enabled: true },
            },
            legend: {
              show: false,
            },
            dataLabels: {
              enabled: false,
            },
            grid: {
              borderColor: "rgba(119, 119, 142, 0.05)",
            },
            title: {
              // text: "Batch Wise Production Data",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              title: {
                text: "Batch No.",
                style: { colors: "#8c9097", fontSize: "16px", fontWeight: 600 },
              },
              labels: {
                rotate: -90,
                rolateAlways: true,
                show: false,
                style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
              },
            },
            yaxis: {
              title: {
                // text: "Production Count",
                style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 },
              },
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
          type="scatter"
        />
      </div>
    );
  }
}
