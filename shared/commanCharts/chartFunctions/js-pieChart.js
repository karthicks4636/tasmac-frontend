import { generateColors } from "@/component/generateChartColors/generateChartColors";

// const colors = [
//     'rgba(0, 123, 255, 0.6)',   // Blue
//     'rgba(40, 167, 69, 0.6)',   // Green
//     'rgba(255, 193, 7, 0.6)',   // Yellow
//     'rgba(220, 53, 69, 0.6)',   // Red
//     'rgba(23, 162, 184, 0.6)',  // Cyan
//     'rgba(108, 117, 125, 0.6)', // Gray
//     'rgba(255, 87, 34, 0.6)',   // Orange
//     'rgba(96, 125, 139, 0.6)',  // Blue Gray
//     'rgba(76, 175, 80, 0.6)',   // Light Green
//     'rgba(63, 81, 181, 0.6)',   // Indigo
//     'rgba(233, 30, 99, 0.6)',   // Pink
//     'rgba(156, 39, 176, 0.6)',  // Purple
//     'rgba(103, 58, 183, 0.6)',  // Deep Purple
//     'rgba(255, 152, 0, 0.6)',   // Amber
//     'rgba(0, 188, 212, 0.6)'    // Teal
// ];

const labelColorMap = {
    "SCOTCH WISKY-WINE": 'rgba(217, 217, 217, 0.6)', // #d9d9d9
    "VODKA": 'rgba(247, 214, 85, 0.6)',              // #f7d655
    "WHISKY": 'rgba(217, 164, 115, 0.6)',            // #d9a473
    "RUM": 'rgba(255, 179, 236, 0.6)',               // #ffb3ec
    "BRANDY": 'rgba(185, 171, 146, 0.6)',            // #b9ab92
    "GIN": 'rgba(128, 128, 255, 0.6)',               // #8080ff
    "BEER": 'rgba(102, 255, 102, 0.6)'               // #66ff66
};

const jsTransformForPieChart = (data) => {
    const chartObj = data[3];
    const chartTitle = JSON.parse(data[2][0].chartHeaders)[0];

    const sampleEntry = chartObj[0];
    const categoryKey = Object.keys(sampleEntry).find(key => key === 'category');
    const valueKeys = Object.keys(sampleEntry).filter(key => key !== categoryKey);

    const uniqueCategories = [...new Set(chartObj.map(entry => entry[categoryKey]))];
    const colors = generateColors(uniqueCategories.length);
    const hoverColors = colors.map(color => color.replace('0.6', '1'));

    if (!categoryKey || !valueKeys.length) {
        console.error("Required keys not found in the data for pie chart");
        return;
    }

    const transformed = {
        type: 'pie',
        data: {
            labels: chartObj.map(row => row[categoryKey]),
            datasets: [{
                data: chartObj.map(row => valueKeys.reduce((acc, key) => acc + Number(row[key]), 0)),
                backgroundColor: chartObj.map(row => labelColorMap[row[categoryKey]] || colors.slice(0, chartObj.length)[chartObj.indexOf(row)]),
                hoverBackgroundColor: chartObj.map(row => labelColorMap[row[categoryKey]] ? labelColorMap[row[categoryKey]].replace('0.6', '1') : hoverColors.slice(0, chartObj.length)[chartObj.indexOf(row)]),
                hoverBorderColor: 'rgba(220, 220, 220, 1)',
                hoverBorderWidth: 3,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'rectRounded',
                        color: '#8c9097',
                        font: {
                            size: 12,
                            weight: 'bold',
                        },
                    },
                },
                tooltip: {
                    enabled: true,
                    callbacks: {
                        labelPointStyle: function (context) {
                            return {
                                pointStyle: 'rectRounded',
                                rotation: 0
                            };
                        },
                        label: function (context) {
                            const label = context.label || '';
                            const value = context.raw;

                            if (value === 0 || value < 100000) return `${label}: ${value}`;

                            const abbreviations = ['Lac', 'Cr'];
                            const order = Math.floor(Math.log10(value) / 5);
                            const abbreviation = abbreviations[order - 1];
                            return `${label}: ${(value / Math.pow(100, order)).toFixed(2)} ${abbreviation}`;
                        },
                        title: function (context) {
                            return context[0].label;
                        },
                    },
                },
                datalabels: {
                    display: 'auto',
                    formatter: (value, context) => {
                        const total = context.chart.data.datasets[0].data.reduce((acc, val) => acc + val, 0);
                        const percentage = ((value / total) * 100).toFixed(2) + '%';
                        return percentage;
                    },
                    color: '#fff',
                    font: {
                        size: 18,
                        weight: 'bold'
                    },
                    anchor: 'center',
                    align: 'center',
                    clip: false,
                    clamp: true,
                    padding: {
                        top: 0,
                        bottom: 0,
                    },
                },
                animation: {
                    animateRotate: true,
                    animateScale: false,
                }
            },
        },
    };

    return {
        data: data,
        chartData: transformed
    };
};

export { jsTransformForPieChart };
