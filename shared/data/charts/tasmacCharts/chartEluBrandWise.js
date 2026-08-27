// chartEluBrandWise.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartEluBrandWiseComponent extends Component {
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

      const categories = jsonData.map((item) => item.brandName);
      const seriesData = jsonData.map((item) => ({
        name: item.brandName,
        data: [
          { name: 'ELU Consumption Stock', data: parseFloat(item.eluConsumptionStock) },
          { name: 'ELU Inward Stock', data: parseFloat(item.eluInwardStock) },
          { name: 'Current Stock', data: parseFloat(item.currentStock) },
        ],
      }));
      
      const transposedData = seriesData.reduce((acc, curr) => {
        curr.data.forEach(({ name, data }) => {
          if (!acc[name]) acc[name] = [];
          acc[name].push(data);
        });
        return acc;
      }, {});
      
      // Convert to the desired format
      const transformedSeries = Object.entries(transposedData).map(([name, data]) => ({
        name,
        data,
      }));

      if (categories.length > 0 && seriesData.length > 0) {
        this.setState({
          series: transformedSeries,
          options: {
            chart: {
              height: 320,
              type: "bar",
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
            plotOptions: {
              bar: {
                horizontal: false,
                columnWidth: "55%",
                endingShape: "rounded",
                borderRadius: 2,
                distributed: false,
              },
            },
            xaxis: {
              categories: categories,
              title: {
                text: "Brand Names",
              },
              labels:{
                show: false,
              }
            },
            yaxis: {
              title: {
                // text: "Stock Quantity",
                rotate: -90,
              },
              labels: {
                show: true,
                
                formatter: function (value) {
                  if (value === 0 || value < 1000) return value;
                  const abbreviations = ['K', 'M', 'B', 'T'];
                  const order = Math.floor(Math.log10(value) / 3);
                  const abbreviation = abbreviations[order - 1];
                  return value / Math.pow(1000, order) + abbreviation;
              },
              }
            },
            dataLabels: { enabled: false },
            legend: {
              show: false,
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
