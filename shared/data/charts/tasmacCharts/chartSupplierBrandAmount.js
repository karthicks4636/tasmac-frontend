// chartSupplierBrandAmount.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartSupplierBrandAmountComponent extends Component {
  constructor(props) {
    super(props);

    this.state = {
      series: [{ name: "Total Amount", data: [] }],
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
      const productData = jsonData.data;

      const categories = productData.map((item) => item.supplierName);
      const seriesData = productData.map(({ brandName, totalAmount }) => ({
        // name: brandName,
        data: [brandName],
      }));

console.log("seriesjinvidfnv", seriesData);

      if (categories.length > 0 && seriesData.length > 0) {
        this.setState({
          series: seriesData,
          options: {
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
              show: true,
            },
            plotOptions: {
              bar: { horizontal: false, columnWidth: "55%", endingShape: "rounded", borderRadius: 2, distributed: false },
            },
            stroke: { show: true, width: 2, colors: ["transparent"] },
            grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
            title: {
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              categories: categories,
              title: { text: "← Suppliers →", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
              labels: {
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
              followCursor: true,
              y: {
                title: {
                  formatter: function (val) {
                    return val;
                  },
                },
              },
            },
          },
        });
      } else {
        console.error("Error: Categories or seriesData is empty");
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  render() {
    return (
      <div>
        <ReactApexChart height={320} options={this.state.options} series={this.state.series} type="bar" />
      </div>
    );
  }
}
