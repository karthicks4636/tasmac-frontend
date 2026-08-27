import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartCompanyAndProductMappingComponent extends Component {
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

  fetchChartData = async () => {
    try {
      const apiUrl = process.env.API_URL;
      const token = localStorage.getItem("token");
      const response = await axios.get(
        `${apiUrl}/getCompanyNameProductNameRecords`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const resultData = response?.data?.data?.result[0];
      const productData = resultData.data;

      if (productData.length > 0) {
        const series = [];

        const groupedData = {};
        productData.forEach((item) => {
          const key = `${item.CompanyName}-${item.ProductName}`;
          if (!groupedData[key]) {
            groupedData[key] = [];
          }
          groupedData[key].push(parseInt(item.records));
        });

        for (const key in groupedData) {
          const [companyName, productName] = key.split('-');
          const values = groupedData[key];
          const totalRecords = values.reduce((acc, curr) => acc + curr, 0);
          series.push({
            x: companyName,
            y: productName,
            value: totalRecords,
          });
        }

        this.setState({
          series: [
            {
              data: series,
            },
          ],
          options: {
            chart: {
              height: 320,
              type: "heatmap",
            },
            title: {
              text: "Company And Product Hierarchy",
              align: "left",
              style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
            },
            plotOptions: {
              heatmap: {
                distributed: true,
              },
            },
            legend: {
              show: false,
            },
            dataLabels: {
              enabled: true,
              formatter: function (val) {
                return val;
              },
            },
            xaxis: {
              labels: {
                show: true,
              },
            },
            yaxis: {
              labels: {
                show: true,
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
          type="heatmap"
        />
      </div>
    );
  }
}
