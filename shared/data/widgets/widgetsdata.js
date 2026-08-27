
import dynamic from "next/dynamic";
import { Component } from "react";
const ReactApexChart = dynamic(() => import("react-apexcharts"), { ssr: false });

//Total Sales

export const sales = [
  { id: 1, icon: "briefcase-2-line", class: "Total Sales", data: "15,800", data1: "+25.8%", color: "success", color1: "primary" },
  { id: 2, icon: "bill-line", class: "Total Tax", data: "$12,650", data1: "+12.2%", color: "success", color1: "secondary" },
  { id: 3, icon: "wallet-2-line", class: "Total Income", data: "$14,800", data1: "+7.45%", color: "success", color1: "success" },
  { id: 4, icon: "line-chart-line", class: "Total Expenses", data: "$7,566", data1: "-3.21%", color: "danger", color1: "info" },
  { id: 5, icon: "money-dollar-box-line", class: "Sales Profit", data: "$7,474", data1: "+36.03%", color: "success", color1: "warning" },
  { id: 6, icon: "profile-line", class: "Opex Ratio", data: "32%", data1: "+0.89%", color: "success", color1: "danger" },
];

//bitcoins

export class Bitcoins extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [
        {
          data: [34, 55, 41, 67, 22, 43, 21]
        },
      ],
      options: {
        chart: {
          sparkline: {
            enabled: true
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 3,
            right: 6,
            blur: 3,
            color: ["#47bbed"],
            opacity: 0.2
          },
          type: "line",
          height: 20,
          width: 100
        },
        tooltip: {
          x: {
            show: false
          },
          y: {
            title: {
              formatter: function (seriesName) {
                return "";
              }
            }
          },
          marker: {
            show: false
          }
        },
        colors: ["#47bbed"],
        stroke: {
          width: [1.5],
          curve: ["smooth"],
        },
        xaxis: {
          crosshairs: {
            show: false,
          }
        },
        fill: {
          type: "gradient",
          gradient: {
            opacityFrom: 0.9,
            opacityTo: 0.9,
            stops: [0, 98],
          }
        },
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={20} width={100} options={this.state.options} series={this.state.series} type="line" />
      </div>
    );
  }
}

//Ethereum

export class Ethereum extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [
        {
          data: [34, 55, 41, 47, 32, 53, 31]
        },
      ],
      options: {
        chart: {
          sparkline: {
            enabled: true
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 3,
            right: 6,
            blur: 3,
            color: ["#60a5fa"],
            opacity: 0.2
          },
          type: "line",
          height: 20,
          width: 100
        },
        tooltip: {
          x: {
            show: false
          },
          y: {
            title: {
              formatter: function (seriesName) {
                return "";
              }
            }
          },
          marker: {
            show: false
          }
        },
        colors: ["#60a5fa"],
        stroke: {
          width: [1.5],
          curve: ["smooth"],
        },
        xaxis: {
          crosshairs: {
            show: false,
          }
        },
        fill: {
          type: "gradient",
          gradient: {
            opacityFrom: 0.9,
            opacityTo: 0.9,
            stops: [0, 98],
          }
        },
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={20} width={100} options={this.state.options} series={this.state.series} type="line" />
      </div>
    );
  }
}

//dshCoin

export class DshCoin extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [
        {
          data: [31, 53, 32, 47, 41, 55, 44]
        },
      ],
      options: {
        chart: {
          sparkline: {
            enabled: true
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 3,
            right: 6,
            blur: 3,
            color: ["#FF534D"],
            opacity: 0.2
          },
          type: "line",
          height: 20,
          width: 100
        },
        tooltip: {
          x: {
            show: false
          },
          y: {
            title: {
              formatter: function (seriesName) {
                return "";
              }
            }
          },
          marker: {
            show: false
          }
        },
        colors: ["#FF534D"],
        stroke: {
          width: [1.5],
          curve: ["smooth"],
        },
        xaxis: {
          crosshairs: {
            show: false,
          }
        },
        fill: {
          type: "gradient",
          gradient: {
            opacityFrom: 0.9,
            opacityTo: 0.9,
            stops: [0, 98],
          }
        },
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={20} width={100} options={this.state.options} series={this.state.series} type="line" />
      </div>
    );
  }
}

//Golem

export class Golem extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [
        {
          data: [21, 43, 22, 45, 35, 55, 34]
        },
      ],
      options: {
        chart: {
          sparkline: {
            enabled: true
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 3,
            right: 6,
            blur: 3,
            color: ["#FFBE14"],
            opacity: 0.2
          },
          type: "line",
          height: 20,
          width: 100
        },
        tooltip: {
          x: {
            show: false
          },
          y: {
            title: {
              formatter: function (seriesName) {
                return "";
              }
            }
          },
          marker: {
            show: false
          }
        },
        colors: ["#FFBE14"],
        stroke: {
          width: [1.5],
          curve: ["smooth"],
        },
        xaxis: {
          crosshairs: {
            show: false,
          }
        },
        fill: {
          type: "gradient",
          gradient: {
            opacityFrom: 0.9,
            opacityTo: 0.9,
            stops: [0, 98],
          }
        },
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={20} width={100} options={this.state.options} series={this.state.series} type="line" />
      </div>
    );
  }
}

//Total Revenue

export class WidgetsRevenue extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [{
        name: "Revenue",
        data: [55, 55, 52, 52, 55, 55, 58, 58, 53, 53, 55, 55]
      }],
      options: {
        chart: {
          height: 180,
          type: "area",
          sparkline: {
            enabled: true
          }
        },
        dataLabels: {
          enabled: false
        },
        stroke: {
          width: [1.4],
          show: true,
          curve: ["smooth"],
        },
        xaxis: {
          crosshairs: {
            show: false,
          }
        },
        legend: {
          show: false
        },
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        markers: {
          size: 0
        },
        colors: ["#60a5fa"],
        fill: {
          type: "gradient",
          gradient: {
            shadeIntensity: 1,
            opacityFrom: 0.4,
            opacityTo: 0.7,
            stops: [0, 100]
          }
        },
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={180} options={this.state.options} series={this.state.series} type="area" />
      </div>
    );
  }
}

//Recent Applicants

export class Applicants extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [{
        name: "Job Applied",
        type: "line",
        data: [25, 50, 30, 55, 20, 45, 30]
      }, {
        name: "Job Viewed",
        type: "area",
        data: [35, 25, 40, 30, 45, 35, 60]
      }],
      options: {
        chart: {
          height: 348,
          type: "line",
          stacked: false,
          toolbar: {
            show: false
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 7,
            left: 1,
            blur: 3,
            color: "#000",
            opacity: 0.2
          },
        },
        colors: ["rgba(90,102,2411, 1)", "rgba(90,102,241, 0.1)"],
        grid: {
          borderColor: "rgba(107 ,114 ,128,0.1)",
          padding: {
            top: 10,
            right: 0,
            bottom: 0,
            left: 0
          },
        },
        stroke: {
          width: [2, 2],
          curve: "smooth",
          dashArray: [0, 4]
        },
        labels: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
        markers: {
          size: 4,
          hover: {
            size: 5
          }
        },
        fill: {
          opacity: [0.85, 0.25, 1],
          gradient: {
            inverseColors: false,
            shadeIntensity: 1,
            shade: "light",
            type: "vertical",
            opacityFrom: 0.85,
            opacityTo: 0.55,
            stops: [0, 100, 100, 100]
          }
        },
        legend: {
          show: true,
          position: "top",
          fontFamily: "Inter, sans-serif",
          markers: {
            width: 10,
            height: 10,
          }
        },
        xaxis: {
          type: "week",
          axisBorder: {
            show: true,
            color: "rgba(119, 119, 142, 0.05)",
            offsetX: 0,
            offsetY: 0,
          },
          axisTicks: {
            show: true,
            borderType: "solid",
            color: "rgba(119, 119, 142, 0.05)",
            width: 6,
            offsetX: 0,
            offsetY: 0
          },
          labels: {
            rotate: -90
          }
        },
        yaxis: {
          title: {
            style: {
              color: "#adb5be",
              fontSize: "14px",
              fontFamily: "Inter, sans-serif",
              fontWeight: 600
            },
          },
          labels: {
            formatter: function (y) {
              return y.toFixed(0) + "";
            }
          }
        },
        tooltip: {
          shared: true,
          intersect: false,
          y: {
            formatter: function (y) {
              if (typeof y !== "undefined") {
                return y.toFixed(0) + " points";
              }
              return y;

            }
          }
        }
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={348} options={this.state.options} series={this.state.series} type="line" />
      </div>
    );
  }
}

//Sessions By Device

export class SessionsDevice extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [
        {
          name: "Tablet",
          data: [[10, 35, 80]]
        },
        {
          name: "Mobile",
          data: [[22, 10, 80]]
        },
        {
          name: "Desktop",
          data: [[25, 25, 150]]
        },
      ],
      options: {
        chart: {
          height: 350,
          type: "bubble",
          toolbar: {
            show: false
          }
        },
        grid: {
          borderColor: "rgba(107 ,114 ,128,0.1)",
          strokeDashArray: 3
        },
        colors: ["#f43f63", "#60a5fa", "#6366f1"],
        dataLabels: {
          enabled: false
        },
        legend: {
          show: true,
          fontSize: "13px",
          labels: {
            colors: "#959595",
          },
          markers: {
            width: 10,
            height: 10,
          },
        },
        xaxis: {
          min: 0,
          max: 50,
          labels: {
            show: false,
          },
          axisBorder: {
            show: false,
          },
        },
        yaxis: {
          max: 50,
          labels: {
            show: false,
          },
        }
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={350} options={this.state.options} series={this.state.series} type="bubble" />
      </div>
    );
  }
}

//Target Report

export class TargetReport extends Component {
  constructor(props) {
    super(props);

    this.state = {

      series: [{
        data: [17, 22, 37, 47, 39, 28, 14],
        name: "Revenue",
      }],
      options: {
        chart: {
          type: "bar",
          height: 235,
          toolbar: {
            show: false
          },
          dropShadow: {
            enabled: true,
            enabledOnSeries: undefined,
            top: 6,
            left: 6,
            blur: 3,
            color: "#000",
            opacity: 0.05
          },
        },
        plotOptions: {
          bar: {
            columnWidth: "35%",
            borderRadius: 4,
            horizontal: false,
            colors: {
              ranges: [{
                from: 41,
                to: Infinity,
                color: "rgba(90,102,2411, 1)",
              },
              {
                from: 0,
                to: 40,
                color: "rgba(90,102,241, 0.1)"
              }]
            },
          }
        },
        dataLabels: {
          enabled: false
        },
        grid: {
          show: false,
          borderColor: "transparent",
          padding: {
            top: 0,
            right: 0,
            bottom: 0,
            left: 0
          },
          yaxis: {
            lines: {
              show: false
            }
          },
        },
        xaxis: {
          categories: ["Mon", "Tues", "Wed", "Thu", "Fri", "Sat", "Sun"],
          colors: "#fff",
          axisBorder: {
            show: false
          },
          axisTicks: {
            show: false
          },
          labels: {
            rotate: -90,
            style: {
              fontFamily: "Inter, sans-serif",
            },
          }
        },
        yaxis: {
          colors: "#fff",
          axisBorder: {
            show: false
          },
          axisTicks: {
            show: false
          },
          labels: {
            show: false
          }
        }
      },

    };
  }

  render() {
    return (

      <div>
        <ReactApexChart height={235} options={this.state.options} series={this.state.series} type="bar" />
      </div>
    );
  }
}
