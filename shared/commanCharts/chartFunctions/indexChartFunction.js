import { jsTransformForHorizontalBarChart } from "./js-horizontalBarChart";
import { jsTransformForVerticalBarChart } from "./js-verticalBarChart";
import { jsTransformForStackedBarChart } from "./js-stackedBarChart";
import { jsTransformForGroupedBarChart } from "./js-groupedBarChart";
import { jsTransformForLineChart } from "./js-lineChart";
import { jsTransformForPieChart } from "./js-pieChart";
import { jsTransformForDonutChart } from "./js-donutChart";
import { jsTransformForAreaChart } from "./js-areaChart";
// import other transformation functions here

export const transformFunctions = {
    bar: jsTransformForHorizontalBarChart,
    columnBar: jsTransformForVerticalBarChart,
    stackedBar: jsTransformForStackedBarChart,
    groupedBar: jsTransformForGroupedBarChart,
    line: jsTransformForLineChart,
    pie: jsTransformForPieChart,
    donut: jsTransformForDonutChart,
    area: jsTransformForAreaChart,
    // map other chart types to their respective transformation functions
};
