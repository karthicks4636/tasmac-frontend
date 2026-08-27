import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartCompanyWiseMonthlyUploadedComponent extends Component {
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
      const dataArray = jsonData[4].JsonResult;

      const productData = dataArray; // JSON.parse(dataArray);

      if (productData.length > 0) {
        
        productData.sort((a, b) => {
          const [aMonth, aYear] = a.monthName.split("-");
          const [bMonth, bYear] = b.monthName.split("-");
          return new Date(`${aYear}-${aMonth}`).getTime() - new Date(`${bYear}-${bMonth}`).getTime();
        });

        const groupedData = {};
        productData.forEach((item) => {
          if (!groupedData[item.companyName]) {
            groupedData[item.companyName] = [];
          }
          groupedData[item.companyName].push({
            monthName: item.monthName,
            totalCount: parseInt(item.totalCount, 10),
          });
        });

        const series = [];
        const categories = Array.from(
          new Set(productData.map((item) => item.monthName))
        );

        for (const CompanyName in groupedData) {
          const dataPoints = Array(categories.length).fill(0);
          groupedData[CompanyName].forEach((item) => {
            const index = categories.indexOf(item.monthName);
            if (index !== -1) {
              dataPoints[index] = item.totalCount;
            }
          });

          series.push({
            name: CompanyName,
            data: dataPoints,
          });
        }

        this.setState({
          series: series,
          options: {
            chart: {
              height: 320,
              type: "line",
              zoom: { enabled: true },
            },
            dataLabels: { enabled: false },
            legend: {
              show: false,
              position: "top",
            },
            stroke: { width: 2 },
            grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
            title: {
              // text: "Company Wise Monthly Uploaded",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            xaxis: {
              categories: categories,
              title: {
                text: "Month",
                style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 },
              },
              labels: {
                show: true,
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
          type="line"
        />
      </div>
    );
  }
}
