// chartSupplierBrandHeirarchy.js
import dynamic from "next/dynamic";
import React, { Component } from "react";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartSupplierBrandHeirarchyComponent extends Component {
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
      const dataArray = jsonData;

      const treemapData = [];

      dataArray.forEach((item) => {

        const dataPoint = {
          x: `${item.supplierName} - ${item.brandName}`, // Hierarchy based on Supplier Name
          y: item.quantity, // Sub-hierarchy based on Brand Name
          // value: item.quantity, // Size of the rectangle based on Quantity
        };

        treemapData.push(dataPoint);
      });

      this.setState({
        series: [
          {
            data: treemapData,
          },
        ],
        options: {
          chart: {
            height: 320,
            type: "treemap",
          },
          title: {
            align: "left",
            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
          },
          plotOptions: {
            treemap: {
              distributed: true,
              enableShades: true,
            },
          },
          legend: {
            show: false,
          },
          dataLabels: {
            enabled: true,
            formatter: function (val) {
              return val.y;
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
          type="treemap"
        />
      </div>
    );
  }
}
