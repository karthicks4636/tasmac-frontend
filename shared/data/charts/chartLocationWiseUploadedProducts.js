import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";
const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartLocationWiseUploadedProductsComponent extends Component {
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
      const dataArray = jsonData[5].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      const category = [...new Set(productData.map(item => item.plantCode))];

      // Creating the data structure
      const transformedData = {
        data: {
          categories: category,
          series: []
        }
      };

      // Grouping data by product name
      const groupedData = {};
      productData.forEach(item => {
          if (!groupedData[item.productName]) {
            groupedData[item.productName] = [];
          }
          groupedData[item.productName].push(item.totalCount.toString());
      });

      // Creating series data
      for (const productName in groupedData) {
        transformedData.data.series.push({
          name: productName,
          data: groupedData[productName]
        });
      }

      // Integrate into existing code
      const categories = transformedData.data.categories || [];
      const seriesData = transformedData.data.series || [];

      if (categories.length > 0 && seriesData.length > 0) {
        this.setState({
          series: seriesData,
          options: {
            chart: {
              height: 320,
              type: "bar",
              stacked: true,
            },
            dataLabels: { enabled: false },
            legend: {
              show: false,
              position: "top",
            },
            plotOptions: {
              bar: { horizontal: false, columnWidth: "55%", endingShape: "rounded" },
            },
            stroke: { show: true, width: 2, colors: ["transparent"] },
            grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
            title: {
              // text: "Location Wise Uploaded Products",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              labels:{
                show: false,
              },
              categories: categories,
              title: { text: "Location", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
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
            tooltip: {
                shared: true,
                intersect: false,
                followCursor: false,
                style: { position: "relative", zIndex: 999 },
                // y: {
                //     formatter: function (val) {
                //         return val;
                //     }
                // },
            },
          },
        });
      } else {
        console.error("Error: categories or seriesData is empty");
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
