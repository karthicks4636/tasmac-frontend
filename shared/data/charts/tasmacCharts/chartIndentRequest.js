// ChartIndentRequestComponent.js
import dynamic from "next/dynamic";
import React, { Component } from "react";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartIndentRequestComponent extends Component {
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

      const categories = jsonData.map((item) => Object.values(item)[0]);
      const seriesData = Object.keys(jsonData[0]).map((key) => ({
        name: key,
        data: jsonData.map((item) => item[key]),
      }));

      const options = {
        chart: {
          height: 320,
          type: "bar",
          stacked: true,
          toolbar: {
            show: true,
            offsetX: 0,
            offsetY: 0,
            tools: {
              download: true,
              selection: true,
              zoom: true,
              zoomin: true,
              zoomout: true,
              pan: true,
              reset: true,
            },
          },
        },
        dataLabels: { enabled: false },
        legend: {
          show: false,
          position: "top",
          horizontalAlign: "left",
          offsetX: 40,
        },
        plotOptions: {
          bar: {
            horizontal: false,
            columnWidth: "55%",
            endingShape: "rounded",
            borderRadius: 2,
            distributed: false,
          },
        },
        stroke: { show: true, width: 2, colors: ["transparent"] },
        grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
        title: {
          align: "left",
          style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
        },
        xaxis: {
          categories: categories,
          title: {
            text: Object.keys(jsonData[0])[0], // Use the key of the first item as x-axis title
            style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 },
          },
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
              const abbreviations = ["K", "M", "B", "T"];
              const order = Math.floor(Math.log10(value) / 3);
              const abbreviation = abbreviations[order - 1];
              return value / Math.pow(1000, order) + abbreviation;
            },
          },
        },
        tooltip: {
          shared: true,
          intersect: false,
          // followCursor: true,
          y: {
            title: {
              formatter: function (val) {
                return val;
              },
            },
          },
        },
      };

      this.setState({
        series: seriesData,
        options: options,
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
          type="bar"
        />
      </div>
    );
  }
}
