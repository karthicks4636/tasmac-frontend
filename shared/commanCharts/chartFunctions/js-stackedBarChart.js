import { generateColors } from "@/component/generateChartColors/generateChartColors";

const colors = generateColors(30);
const hoverColors = colors.map(color => color.replace('0.6', '1'));

const abbreviateNumber = (value) => {
    if (value === 0 || isNaN(value) || value < 1000) return value;
    
    const absValue = Math.abs(value);
    
    if (absValue >= 10000000) { // 1 crore or more
        return (value / 10000000).toFixed(2) + 'Cr';
    }
    if (absValue >= 100000) { // 1 lakh or more
        return (value / 100000).toFixed(2) + 'Lac';
    }
    if (absValue >= 1000) { // 1 thousand or more
        return (value / 1000).toFixed(2) + 'K';
    }
    
    return value;
};

const getTransformedData = (chatObj, valueKeys, labels, stackCategories) => {
    const datasets = stackCategories.map((stackCategory, index) => {
        const data = labels.map(label => chatObj[label]?.[stackCategory] ?? 0);
        return {
            label: stackCategory,
            data,
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1,
            hoverBackgroundColor: hoverColors[index % hoverColors.length],
            hoverBorderColor: 'rgba(220, 220, 220, 1)',
            hoverBorderWidth: 2,
        };
    });

    return datasets;
};

const jsTransformForStackedBarChart = (data) => {
    const chatObj = data[3];
    const chartTitle = JSON.parse(data[2][0].chartHeaders)[0];

    const sampleEntry = chatObj[0];
    const categoryKeys = Object.keys(sampleEntry).filter(key => key.includes('category'));
    const valueKeys = Object.keys(sampleEntry).filter(key => !key.includes('category'));

    if (!categoryKeys.length || !valueKeys.length) {
        console.error("Required keys not found in the data for bar chart");
        return;
    }

    const xAxisKey = categoryKeys.find(key => key === 'category' || key === 'category1');
    const stackCategoryKey = categoryKeys.find(key => key === 'category2');

    let labels, datasets;

    if (xAxisKey && !stackCategoryKey) {
        labels = chatObj.map(row => row[xAxisKey]);
        datasets = valueKeys.map((valueKey, index) => ({
            label: valueKey,
            data: chatObj.map(row => Number(row[valueKey])),
            backgroundColor: colors[index % colors.length],
            borderColor: colors[index % colors.length],
            borderWidth: 1,
            hoverBackgroundColor: hoverColors[index % hoverColors.length],
            hoverBorderColor: 'rgba(220, 220, 220, 1)',
            hoverBorderWidth: 2,
        }));
    } else if (xAxisKey && stackCategoryKey) {
        const stackedData = chatObj.reduce((acc, row) => {
            const xCategory = row[xAxisKey];
            const stackCategory = row[stackCategoryKey];
            if (!acc[xCategory]) acc[xCategory] = {};
            valueKeys.forEach(valueKey => {
                acc[xCategory][stackCategory] = (acc[xCategory][stackCategory] || 0) + Number(row[valueKey]);
            });
            return acc;
        }, {});

        labels = Object.keys(stackedData);
        const stackCategories = Array.from(new Set(chatObj.map(row => row[stackCategoryKey])));
        datasets = getTransformedData(stackedData, valueKeys, labels, stackCategories);
    } else {
        console.error("Invalid category keys found in the data for bar chart");
        return;
    }

    const transformed = {
        type: 'bar',
        data: {
            labels,
            datasets
        },
        options: {
            indexAxis: 'x',
            elements: {
                bar: {
                    borderRadius: 6,
                },
            },
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    stacked: true,
                    title: {
                        display: true,
                        text: `← ${chartTitle.xAxisTitle} →`,
                        color: '#8c9097',
                        font: {
                            size: 14,
                            weight: 'bold',
                        },
                        offset: true,
                        padding: { top: 0, bottom: 40 }
                    },
                    grid: {
                        display: false,
                    },
                    ticks: {
                        color: '#8c9097',
                        font: {
                            size: 12,
                            weight: 'bold',
                        },
                    },
                },
                y: {
                    stacked: true,
                    ticks: {
                        color: '#8c9097',
                        font: {
                            size: 12,
                            weight: 'bold',
                        },
                        callback: abbreviateNumber,
                    },
                    title: {
                        display: true,
                        text: `← ${chartTitle.yAxisTitle} →`,
                        color: '#8c9097',
                        font: {
                            size: 14,
                            weight: 'bold',
                        },
                    },
                },
            },
            plugins: {
                legend: {
                    display: false,
                    position: 'top',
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
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: {
                        size: 14,
                        weight: 'bold',
                        color: '#fff',
                    },
                    bodyFont: {
                        size: 16,
                        weight: 'bold',
                        color: '#fff',
                    },
                    usePointStyle: true,
                    callbacks: {
                        labelPointStyle: () => ({ pointStyle: 'rectRounded', rotation: 0 }),
                        label: (context) => {
                            const label = context.dataset.label || '';
                            const value = context.raw;
                            if (stackCategoryKey) {
                                return value > 0 ? `${label}: ${abbreviateNumber(value)}` : null;
                            } else {
                                return `${label}: ${abbreviateNumber(value)}`;
                            }
                        },
                        title: (context) => context[0].label,
                    },
                },
                datalabels: {
                    display: false,
                },
            },
        },
    };

    return {
        data: data,
        chartData: transformed
    };
};

export { jsTransformForStackedBarChart };