import { generateColors } from "@/component/generateChartColors/generateChartColors";

const labelColorMap = {
    "SCOTCH WISKY-WINE": 'rgba(217, 217, 217, 0.6)', // #d9d9d9
    "VODKA": 'rgba(247, 214, 85, 0.6)',              // #f7d655
    "WHISKY": 'rgba(217, 164, 115, 0.6)',            // #d9a473
    "RUM": 'rgba(255, 179, 236, 0.6)',               // #ffb3ec
    "BRANDY": 'rgba(185, 171, 146, 0.6)',            // #b9ab92
    "GIN": 'rgba(128, 128, 255, 0.6)',               // #8080ff
    "BEER": 'rgba(102, 255, 102, 0.6)'               // #66ff66
};

const jsTransformForDonutChart = (data) => {
    const chatObj = data[3];
    const chartTitle = JSON.parse(data[2][0].chartHeaders)[0];

    const sampleEntry = chatObj[0];
    const categoryKey = Object.keys(sampleEntry).find(key => key == 'category');
    const valueKeys = Object.keys(sampleEntry).filter(key => key !== categoryKey);

    const uniqueCategories = [...new Set(chatObj.map(entry => entry[categoryKey]))];
    const colors = generateColors(uniqueCategories.length);
    const hoverColors = colors.map(color => color.replace('0.6', '1'));

    if (!categoryKey || !valueKeys) {
        console.error("Required keys not found in the data for pie chart");
        return;
    }

    const transformed = {
        type: 'donut',
        data: {
            labels: chatObj.map(row => row[categoryKey]),
            datasets: [{
                data: chatObj.map(row => valueKeys.reduce((acc, key) => acc + Number(row[key]), 0)),
                backgroundColor: chatObj.map(row => labelColorMap[row[categoryKey]] || colors.slice(0, chatObj.length)[chatObj.indexOf(row)]),
                hoverBackgroundColor: chatObj.map(row => labelColorMap[row[categoryKey]] ? labelColorMap[row[categoryKey]].replace('0.6', '1') : hoverColors.slice(0, chatObj.length)[chatObj.indexOf(row)]),
                hoverBorderColor: 'rgba(220, 220, 220, 1)',
                hoverBorderWidth: 3, // Border width on hover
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
                            return `${label}: ${(value / Math.pow(100, order)).toFixed(2) + abbreviation}`;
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
                    clip: true,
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

export { jsTransformForDonutChart };
