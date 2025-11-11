class ChartManager {
    constructor() {
        this.chartInstances = {};
        this.colors = {
            primary: '#667eea',
            secondary: '#764ba2',
            success: '#28a745',
            danger: '#dc3545',
            warning: '#ffc107',
            info: '#17a2b8'
        };
    }

    createZoneHeatmap(containerId, data) {
        const trace = {
            type: 'heatmap',
            z: data.map(d => [d.consumption]),
            x: data.map(d => d.zone),
            y: ['Consumption'],
            colorscale: [
                [0, '#fff3cd'],
                [0.5, '#ffc107'],
                [1, '#dc3545']
            ],
            showscale: true,
            hoverongaps: false
        };

        const layout = {
            title: 'Coimbatore Zone Energy Heatmap',
            xaxis: { 
                title: 'Zones',
                tickangle: -45
            },
            yaxis: { title: '' },
            margin: { t: 60, l: 80, r: 50, b: 120 }
        };

        Plotly.newPlot(containerId, [trace], layout, {
            responsive: true,
            displayModeBar: false
        });
    }

    createTimeSeriesChart(canvasId, timeData) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        const datasets = Object.keys(timeData).map((zone, index) => ({
            label: zone,
            data: timeData[zone],
            borderColor: this.getColorByIndex(index),
            backgroundColor: this.getColorByIndex(index, 0.1),
            tension: 0.4,
            fill: false
        }));

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.generateTimeLabels(30),
                datasets: datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        position: 'top'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + 
                                       context.parsed.y.toLocaleString() + ' kWh';
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Consumption (kWh)'
                        },
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createPieChart(canvasId, data, title) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        return new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(data),
                datasets: [{
                    data: Object.values(data),
                    backgroundColor: [
                        '#667eea', '#764ba2', '#f093fb', 
                        '#f5576c', '#4facfe', '#43e97b'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: title
                    },
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = ((context.parsed / total) * 100).toFixed(1);
                                return context.label + ': ' + percentage + '%';
                            }
                        }
                    }
                }
            }
        });
    }

    createBarChart(canvasId, data, title, horizontal = false) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        return new Chart(ctx, {
            type: horizontal ? 'bar' : 'bar',
            data: {
                labels: Object.keys(data),
                datasets: [{
                    label: 'Consumption (kWh)',
                    data: Object.values(data),
                    backgroundColor: this.colors.primary,
                    borderColor: this.colors.secondary,
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: horizontal ? 'y' : 'x',
                plugins: {
                    title: {
                        display: true,
                        text: title
                    },
                    legend: {
                        display: false
                    }
                },
                scales: {
                    x: {
                        beginAtZero: true
                    },
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createForecastChart(canvasId, historicalData, forecastData) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        
        const allDates = [...historicalData.dates, ...forecastData.dates];
        const historicalValues = [...historicalData.values, ...Array(forecastData.values.length).fill(null)];
        const forecastValues = [...Array(historicalData.values.length).fill(null), ...forecastData.values];

        return new Chart(ctx, {
            type: 'line',
            data: {
                labels: allDates,
                datasets: [
                    {
                        label: 'Historical',
                        data: historicalValues,
                        borderColor: this.colors.primary,
                        backgroundColor: this.getColorByName('primary', 0.1),
                        tension: 0.4
                    },
                    {
                        label: 'Forecast',
                        data: forecastValues,
                        borderColor: this.colors.danger,
                        backgroundColor: this.getColorByName('danger', 0.1),
                        borderDash: [5, 5],
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Energy Demand Forecast'
                    },
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Consumption (kWh)'
                        },
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createAnomalyScatterPlot(containerId, anomalyData) {
        const trace = {
            x: anomalyData.map(d => d.date),
            y: anomalyData.map(d => d.consumption),
            mode: 'markers',
            type: 'scatter',
            marker: {
                size: anomalyData.map(d => Math.min(d.severity * 5, 20)),
                color: anomalyData.map(d => d.severity),
                colorscale: 'Reds',
                showscale: true,
                colorbar: {
                    title: 'Anomaly Severity'
                }
            },
            text: anomalyData.map(d => `${d.zone}<br>${d.building_id}<br>${d.consumption.toLocaleString()} kWh`),
            hovertemplate: '%{text}<extra></extra>'
        };

        const layout = {
            title: 'Energy Consumption Anomalies',
            xaxis: { title: 'Date' },
            yaxis: { title: 'Consumption (kWh)' },
            margin: { t: 60, l: 80, r: 50, b: 80 }
        };

        Plotly.newPlot(containerId, [trace], layout, {
            responsive: true,
            displayModeBar: false
        });
    }

    // Utility methods
    getColorByIndex(index, alpha = 1) {
        const colorArray = [
            `rgba(102, 126, 234, ${alpha})`,
            `rgba(118, 75, 162, ${alpha})`,
            `rgba(255, 107, 107, ${alpha})`,
            `rgba(78, 205, 196, ${alpha})`,
            `rgba(69, 183, 209, ${alpha})`,
            `rgba(245, 87, 108, ${alpha})`
        ];
        return colorArray[index % colorArray.length];
    }

    getColorByName(colorName, alpha = 1) {
        const color = this.colors[colorName] || this.colors.primary;
        // Convert hex to rgba
        const hex = color.replace('#', '');
        const r = parseInt(hex.substr(0, 2), 16);
        const g = parseInt(hex.substr(2, 2), 16);
        const b = parseInt(hex.substr(4, 2), 16);
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    generateTimeLabels(days) {
        const labels = [];
        const today = new Date();
        
        for (let i = days - 1; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            labels.push(date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric' 
            }));
        }
        
        return labels;
    }

    destroyChart(chartId) {
        if (this.chartInstances[chartId]) {
            this.chartInstances[chartId].destroy();
            delete this.chartInstances[chartId];
        }
    }

    destroyAllCharts() {
        Object.keys(this.chartInstances).forEach(chartId => {
            this.destroyChart(chartId);
        });
    }

    // Animation helpers
    animateValue(element, start, end, duration) {
        const startTime = performance.now();
        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const current = start + (end - start) * progress;
            element.textContent = Math.round(current).toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }

    formatLargeNumber(num) {
        if (num >= 1000000000) {
            return (num / 1000000000).toFixed(1) + 'B';
        } else if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toLocaleString();
    }
}

// Export for use in other modules
window.ChartManager = ChartManager;