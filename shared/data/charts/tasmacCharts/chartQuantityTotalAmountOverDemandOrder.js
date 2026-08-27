// chartQuantityTotalAmountOverDemandOrder.js
import dynamic from "next/dynamic";
import React, { Component } from "react";
import axios from "axios";

const ReactApexChart = dynamic(() => import("react-apexcharts"), {
  ssr: false,
});

export class ChartQuantityTotalAmountOverDemandOrderComponent extends Component {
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

      // Extracting data for Quantity and Total Amount series
      const quantitySeries = [];
      const amountSeries = [];

      jsonData.forEach((data) => {
        quantitySeries.push({
          x: data.noOfDemandOrder,
          y: parseInt(data.quantity, 10),
        });

        amountSeries.push({
          x: data.noOfDemandOrder,
          y: parseFloat(data.totalAmount),
        });
      });

      this.setState({
        series: [
          {
            name: "Quantity",
            data: quantitySeries,
          },
          {
            name: "Amount",
            data: amountSeries,
          },
        ],
        options: {
          chart: {
            height: 320,
            type: "line",
            zoom: { enabled: true },
          },
          dataLabels: { enabled: false },
          legend: {
            show: true,
            position: 'top',
          },
          stroke: { width: 2 },
          grid: { borderColor: "rgba(119, 119, 142, 0.05)" },
          title: {
            // text: "Product Wise Monthly Uploaded",
            align: "left",
            style: { fontSize: "18px", fontWeight: "bold", color: "#8c9097" },
          },
          xaxis: {
            type: 'numeric',
            title: { text: "Number of Demand Orders", style: { colors: "#8c9097", fontSize: "12px", fontWeight: 600 } },
            labels: {
              style: { colors: "#8c9097", fontSize: "11px", fontWeight: 600 },
            },
          },
          yaxis: [
            {
              seriesName: 'Quantity',
              title: {
                text: 'Quantity',
                style: { color: '#008FFB' },
              },
              labels: {
                style: { color: '#008FFB' },
                formatter: function (value) {
                  if (value === 0 || value < 1000) return value;
                  const abbreviations = ['K', 'M', 'B', 'T'];
                  const order = Math.floor(Math.log10(value) / 3);
                  const abbreviation = abbreviations[order - 1];
                  return value / Math.pow(1000, order) + abbreviation;
                },
              },
            },
            {
              seriesName: 'Amount',
              opposite: true,
              title: {
                text: 'Amount',
                style: { color: '#FF4560' },
              },
              labels: {
                style: { color: '#FF4560' },
                formatter: function (value) {
                  const formatter = new Intl.NumberFormat('en-IN', {
                    style: 'currency',
                    currency: 'INR',
                    minimumFractionDigits: 2,
                  });
                  return formatter.format(value);
                },                
              },
            },
          ],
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
          type="line"
        />
      </div>
    );
  }
}
