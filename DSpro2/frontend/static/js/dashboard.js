class EnergyDashboard {
    constructor() {
        this.zones = ['Zone A', 'Zone B', 'Zone C', 'Zone D', 'Zone E'];
        this.currentFilters = {};
        this.charts = {};
        
        this.init();
    }

    init() {
        this.setupInsights();
        this.setupEventListeners();
        this.loadDashboardData();
        this.updateTimestamp();
        // Remove auto-refresh to stop chart movement
        setInterval(() => this.updateTimestamp(), 60000);
    }

    setupInsights() {
        this.insights = [
            {
                type: 'efficiency',
                icon: '💡',
                title: 'High Consumption Zone',
                message: 'Gandhipuram shows highest energy usage due to commercial activity. Monitor peak hours.'
            },
            {
                type: 'savings',
                icon: '💰',
                title: 'Energy Optimization',
                message: 'Industrial zones can reduce costs by 15% through efficient motor usage.'
            },
            {
                type: 'forecast',
                icon: '📈',
                title: 'Seasonal Pattern',
                message: 'Summer months show 25% higher consumption. Plan capacity accordingly.'
            },
            {
                type: 'efficiency',
                icon: '⚡',
                title: 'Grid Performance',
                message: 'Overall city efficiency at 87%. Focus on industrial zone improvements.'
            },
            {
                type: 'savings',
                icon: '🌱',
                title: 'Renewable Energy',
                message: 'Textile mills can benefit from rooftop solar installations.'
            },
            {
                type: 'forecast',
                icon: '🔥',
                title: 'Peak Load Alert',
                message: 'Daily peak occurs at 2-4 PM across all zones. Load balancing needed.'
            }
        ];
    }

    setupEventListeners() {
        document.getElementById('generateInsights').addEventListener('click', () => this.generateNewInsights());
        document.getElementById('refreshBtn').addEventListener('click', () => this.refreshData());
        
        // Chart view toggles
        document.querySelectorAll('.chart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.toggleChartView(e));
        });
    }

    async loadDashboardData() {
        this.showLoading();
        
        try {
            await Promise.all([
                this.loadMetrics(),
                this.loadZoneHeatmap(),
                this.loadTrendsChart(),
                this.loadBuildingChart(),
                this.loadApplianceChart(),
                this.loadForecastChart(),
                this.loadAnomalies(),
                this.loadZoneDetails()
            ]);
        } catch (error) {
            console.error('Error loading dashboard:', error);
            this.showError('Failed to load dashboard data');
        } finally {
            this.hideLoading();
        }
    }

    async loadMetrics() {
        try {
            const response = await fetch('/api/zones');
            const data = await response.json();
            
            if (data.length > 0) {
                const totalConsumption = data.reduce((sum, zone) => sum + zone.total_consumption, 0);
                const peakZone = data[0];
                
                document.getElementById('total-consumption').textContent = 
                    this.formatNumber(totalConsumption);
                document.getElementById('peak-zone').textContent = peakZone.zone;
                
                // Fixed efficiency score
                document.getElementById('efficiency-score').textContent = '87%';
            }
        } catch (error) {
            console.error('Error loading metrics:', error);
        }
    }

    async loadZoneHeatmap() {
        try {
            const response = await fetch('/api/zones');
            const data = await response.json();
            
            // Sort zones by consumption from high to low
            const sortedData = data.sort((a, b) => b.total_consumption - a.total_consumption);
            
            const zones = sortedData.map(d => d.zone);
            const consumptionMatrix = [sortedData.map(d => d.total_consumption)];
            
            const heatmapData = [{
                type: 'heatmap',
                z: consumptionMatrix,
                x: zones,
                y: ['Energy Consumption'],
                colorscale: [
                    [0, '#FFF3E0'],
                    [0.5, '#FF9800'],
                    [1, '#E65100']
                ],
                showscale: true,
                text: sortedData.map(d => [`${(d.total_consumption/1000).toFixed(1)}K`]),
                texttemplate: '%{text}',
                textfont: { color: 'white', size: 14 },
                hovertemplate: '%{z:,.0f} kWh<extra></extra>'
            }];

            const layout = {
                title: 'Zone Energy Heatmap',
                xaxis: { title: 'Zones' },
                yaxis: { title: '' },
                margin: { t: 50, l: 50, r: 50, b: 80 }
            };

            Plotly.newPlot('zone-heatmap', heatmapData, layout, {
                responsive: true, 
                displayModeBar: false,
                scrollZoom: false,
                doubleClick: false,
                showTips: false,
                staticPlot: false
            });
        } catch (error) {
            console.error('Error loading heatmap:', error);
        }
    }

    async loadTrendsChart() {
        // Prevent recreating chart if it already exists
        if (this.charts.trends) {
            return;
        }
        
        const ctx = document.getElementById('trendsChart').getContext('2d');
        
        // Get real trend data from user uploads or use default
        let datasets = [];
        
        try {
            const response = await fetch('/api/trends_data');
            const trendsData = await response.json();
            
            if (trendsData && trendsData.length > 0) {
                // Use real user data
                const zoneData = {};
                const dateLabels = new Set();
                
                trendsData.forEach(entry => {
                    if (!zoneData[entry.zone]) zoneData[entry.zone] = {};
                    zoneData[entry.zone][entry.date] = entry.consumption;
                    dateLabels.add(entry.date);
                });
                
                const sortedDates = Array.from(dateLabels).sort();
                
                datasets = Object.keys(zoneData).slice(0, 5).map((zone, index) => ({
                    label: zone,
                    data: sortedDates.map(date => zoneData[zone][date] || 0),
                    borderColor: this.getZoneColor(index),
                    backgroundColor: this.getZoneColor(index, 0.1),
                    tension: 0.4
                }));
                
                // Update chart labels to use actual dates
                this.chartLabels = sortedDates;
            }
        } catch (error) {
            console.log('Using default trend data:', error);
        }
        
        // Fallback to default data if no user data
        if (datasets.length === 0) {
            const dates = this.generateDateRange(30);
            datasets = this.zones.slice(0, 5).map((zone, index) => {
                const baseValue = 45000 + (index * 12000);
                return {
                    label: zone,
                    data: dates.map((_, i) => {
                        const trend = i * 800;
                        const seasonal = Math.sin(i * 0.3) * 8000;
                        const daily = Math.cos(i * 0.8) * 4000;
                        const random = (Math.random() - 0.5) * 6000;
                        return Math.max(20000, baseValue + trend + seasonal + daily + random);
                    }),
                    borderColor: this.getZoneColor(index),
                    backgroundColor: this.getZoneColor(index, 0.1),
                    tension: 0.4
                };
            });
        }
        
        const dates = this.chartLabels || this.generateDateRange(datasets[0]?.data?.length || 30);

        this.charts.trends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: Array.isArray(dates) && dates[0] instanceof Date ? 
                       dates.map(d => d.toLocaleDateString()) : dates,
                datasets: datasets
            },
            options: {
                responsive: false,
                maintainAspectRatio: true,
                animation: false,
                animations: {
                    colors: false,
                    x: false,
                    y: false
                },
                transitions: {
                    active: {
                        animation: {
                            duration: 0
                        }
                    }
                },
                plugins: {
                    title: { display: true, text: 'Daily Consumption Trends' }
                },
                scales: {
                    y: { 
                        beginAtZero: true,
                        min: 0,
                        max: 120000,
                        ticks: {
                            stepSize: 20000
                        }
                    }
                }
            }
        });
    }

    async loadBuildingChart() {
        // Prevent recreating chart if it already exists
        if (this.charts.building) {
            return;
        }
        
        const ctx = document.getElementById('buildingChart').getContext('2d');
        
        // Get building type data from user uploads or use default
        let buildingData = { 'Industrial': 75, 'Commercial': 20, 'Residential': 5 };
        
        try {
            const response = await fetch('/api/building_distribution');
            const data = await response.json();
            if (data && Object.keys(data).length > 0) {
                buildingData = data;
            }
        } catch (error) {
            console.log('Using default building data:', error);
        }

        this.charts.building = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: Object.keys(buildingData),
                datasets: [{
                    data: Object.values(buildingData),
                    backgroundColor: ['#6B8E23', '#8FBC8F', '#9ACD32', '#90EE90', '#98FB98'].slice(0, Object.keys(buildingData).length),
                    borderWidth: 1,
                    cutout: '60%'
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: false,
                plugins: {
                    legend: { 
                        position: 'bottom',
                        labels: {
                            boxWidth: 8,
                            font: { size: 10 }
                        }
                    }
                }
            }
        });
    }

    async loadApplianceChart() {
        // Prevent recreating chart if it already exists
        if (this.charts.appliance) {
            return;
        }
        
        const ctx = document.getElementById('applianceChart').getContext('2d');
        
        // Get appliance data based on building types from user uploads
        let applianceData = { 'HVAC': 35, 'Lighting': 25, 'Motors': 20, 'Equipment': 15, 'Others': 5 };
        
        try {
            const response = await fetch('/api/appliance_breakdown');
            const data = await response.json();
            if (data && Object.keys(data).length > 0) {
                applianceData = data;
            }
        } catch (error) {
            console.log('Using default appliance data:', error);
        }

        this.charts.appliance = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: Object.keys(applianceData),
                datasets: [{
                    data: Object.values(applianceData),
                    backgroundColor: ['#6B8E23', '#8FBC8F', '#9ACD32', '#90EE90', '#98FB98', '#ADFF2F', '#7CFC00'].slice(0, Object.keys(applianceData).length),
                    borderWidth: 1
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                animation: false,
                plugins: {
                    legend: { 
                        position: 'right',
                        labels: {
                            boxWidth: 8,
                            font: { size: 10 }
                        }
                    }
                }
            }
        });
    }

    async loadForecastChart() {
        // Prevent recreating chart if it already exists
        if (this.charts.forecast) {
            return;
        }
        
        const ctx = document.getElementById('forecastChart').getContext('2d');
        
        try {
            // Get city-wide forecast data
            const forecastResponse = await fetch('/api/city_forecast');
            const forecastData = await forecastResponse.json();
            
            if (forecastData && forecastData.length > 0) {
                this.charts.forecast = new Chart(ctx, {
                    type: 'line',
                    data: {
                        labels: forecastData.map(d => new Date(d.date).toLocaleDateString()),
                        datasets: [{
                            label: 'City-wide Energy Forecast',
                            data: forecastData.map(d => d.predicted_consumption),
                            borderColor: '#ff6b6b',
                            backgroundColor: 'rgba(255, 107, 107, 0.1)',
                            borderDash: [5, 5],
                            tension: 0.4,
                            fill: true
                        }]
                    },
                    options: {
                        responsive: false,
                        maintainAspectRatio: true,
                        animation: false,
                        plugins: {
                            title: { display: true, text: 'Total City Energy Forecast (Next 7 Days)' },
                            legend: { position: 'top' }
                        },
                        scales: {
                            y: { 
                                beginAtZero: true,
                                title: { display: true, text: 'Total Consumption (kWh)' }
                            },
                            x: {
                                title: { display: true, text: 'Date' }
                            }
                        }
                    }
                });
                return;
            }
        } catch (error) {
            console.log('Using default forecast data:', error);
        }
        
        // Fallback to default data
        const forecastDates = this.generateDateRange(7, new Date());
        const forecastData = Array.from({length: 7}, (_, i) => 85000 + (i * 1500) + (Math.random() * 5000));

        this.charts.forecast = new Chart(ctx, {
            type: 'line',
            data: {
                labels: forecastDates.map(d => d.toLocaleDateString()),
                datasets: [{
                    label: 'Predicted Consumption',
                    data: forecastData,
                    borderColor: '#ff6b6b',
                    backgroundColor: 'rgba(255, 107, 107, 0.1)',
                    borderDash: [5, 5],
                    tension: 0.4
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: true,
                animation: false,
                plugins: {
                    title: { display: true, text: 'Energy Demand Forecast (Next 7 Days)' }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    async loadAnomalies() {
        try {
            const response = await fetch('/api/anomalies');
            const anomalies = await response.json();
            
            document.getElementById('anomaly-count').textContent = anomalies.length;
            document.getElementById('alert-badge').textContent = anomalies.length;
            
            const alertsList = document.getElementById('alerts-list');
            alertsList.innerHTML = '';
            
            anomalies.slice(0, 10).forEach(anomaly => {
                const alertItem = document.createElement('div');
                const severity = anomaly.daily_total > anomaly.threshold * 2 ? 'critical' : 'high';
                alertItem.className = `alert-item ${severity}`;
                
                alertItem.innerHTML = `
                    <div style=\"display: flex; justify-content: space-between; align-items: center;\">
                        <div>
                            <strong>${anomaly.zone}</strong> - ${anomaly.building_id}
                            <br><small>Consumption: ${this.formatNumber(anomaly.daily_total)} kWh</small>
                        </div>
                        <span class=\"alert-percentage\">+${Math.round((anomaly.daily_total / anomaly.avg_consumption - 1) * 100)}%</span>
                    </div>
                `;
                alertsList.appendChild(alertItem);
            });
        } catch (error) {
            console.error('Error loading anomalies:', error);
        }
    }

    async loadZoneDetails() {
        try {
            const response = await fetch('/api/zones');
            const data = await response.json();
            
            const zoneGrid = document.getElementById('zone-grid');
            zoneGrid.innerHTML = '';
            
            data.forEach(zone => {
                const zoneCard = document.createElement('div');
                zoneCard.className = 'zone-card';
                zoneCard.innerHTML = `
                    <div class=\"zone-name\">${zone.zone}</div>
                    <div class=\"zone-consumption\">${this.formatNumber(zone.total_consumption)} kWh</div>
                    <div style=\"font-size: 0.8rem; color: #666; margin-top: 0.5rem;\">
                        Efficiency: ${Math.round(80 + Math.random() * 20)}%
                    </div>
                `;
                zoneGrid.appendChild(zoneCard);
            });
        } catch (error) {
            console.error('Error loading zone details:', error);
        }
    }

    async generateNewInsights() {
        const insightsGrid = document.getElementById('insights-grid');
        insightsGrid.innerHTML = '';
        
        try {
            // Try to get dynamic insights from uploaded data
            const response = await fetch('/api/dynamic_insights');
            const dynamicInsights = await response.json();
            
            let selectedInsights;
            if (dynamicInsights && dynamicInsights.length > 0) {
                // Use dynamic insights from actual data
                selectedInsights = dynamicInsights;
            } else {
                // Fallback to static insights
                selectedInsights = this.insights.sort(() => 0.5 - Math.random()).slice(0, 3);
            }
            
            selectedInsights.forEach(insight => {
                const insightCard = document.createElement('div');
                insightCard.className = `insight-card ${insight.type}`;
                insightCard.innerHTML = `
                    <div class="insight-icon">${insight.icon}</div>
                    <div class="insight-content">
                        <h4>${insight.title}</h4>
                        <p>${insight.message}</p>
                    </div>
                `;
                insightsGrid.appendChild(insightCard);
            });
            
        } catch (error) {
            console.error('Error loading dynamic insights:', error);
            // Use static insights as fallback
            const selectedInsights = this.insights.sort(() => 0.5 - Math.random()).slice(0, 3);
            selectedInsights.forEach(insight => {
                const insightCard = document.createElement('div');
                insightCard.className = `insight-card ${insight.type}`;
                insightCard.innerHTML = `
                    <div class="insight-icon">${insight.icon}</div>
                    <div class="insight-content">
                        <h4>${insight.title}</h4>
                        <p>${insight.message}</p>
                    </div>
                `;
                insightsGrid.appendChild(insightCard);
            });
        }
        
        // Show generation feedback
        const button = document.getElementById('generateInsights');
        const originalText = button.textContent;
        button.textContent = 'Generated!';
        button.style.background = '#28a745';
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
        }, 1500);
    }

    refreshData() {
        // Refresh all data including charts when user uploads new data
        this.loadMetrics();
        this.loadAnomalies();
        this.loadZoneDetails();
        
        // Recreate charts with new data
        if (this.charts.building) {
            this.charts.building.destroy();
            this.charts.building = null;
        }
        if (this.charts.trends) {
            this.charts.trends.destroy();
            this.charts.trends = null;
        }
        if (this.charts.appliance) {
            this.charts.appliance.destroy();
            this.charts.appliance = null;
        }
        if (this.charts.forecast) {
            this.charts.forecast.destroy();
            this.charts.forecast = null;
        }
        
        // Reload charts with new data
        this.loadBuildingChart();
        this.loadTrendsChart();
        this.loadApplianceChart();
        this.loadForecastChart();
        this.loadZoneHeatmap();
        
        // Update insights with new data
        this.generateNewInsights();
    }

    exportReport() {
        // Simulate report export
        const blob = new Blob(['Coimbatore Energy Report - ' + new Date().toISOString()], 
                             {type: 'text/plain'});
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'coimbatore-energy-report.txt';
        a.click();
        URL.revokeObjectURL(url);
    }

    toggleChartView(event) {
        const button = event.target;
        const container = button.closest('.chart-container');
        
        // Update button states
        container.querySelectorAll('.chart-btn').forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');
        
        // Switch chart view (implementation depends on specific chart)
        console.log('Switching to view:', button.dataset.view);
    }

    // Utility methods
    generateDateRange(days, startDate = new Date('2024-01-01')) {
        const dates = [];
        for (let i = 0; i < days; i++) {
            const date = new Date(startDate);
            date.setDate(date.getDate() + i);
            dates.push(date);
        }
        return dates;
    }

    getZoneColor(index, alpha = 1) {
        const colors = [
            `rgba(107, 142, 35, ${alpha})`,
            `rgba(143, 188, 143, ${alpha})`,
            `rgba(154, 205, 50, ${alpha})`,
            `rgba(144, 238, 144, ${alpha})`,
            `rgba(124, 252, 0, ${alpha})`
        ];
        return colors[index % colors.length];
    }

    formatNumber(num) {
        if (num >= 1000000) {
            return (num / 1000000).toFixed(1) + 'M';
        } else if (num >= 1000) {
            return (num / 1000).toFixed(1) + 'K';
        }
        return num.toLocaleString();
    }

    updateTimestamp() {
        const date2024 = new Date('2024-12-15T' + new Date().toTimeString().split(' ')[0]);
        document.getElementById('last-updated').textContent = date2024.toLocaleString();
    }

    showLoading() {
        document.querySelectorAll('.chart-container').forEach(container => {
            container.classList.add('loading');
        });
    }

    hideLoading() {
        document.querySelectorAll('.chart-container').forEach(container => {
            container.classList.remove('loading');
        });
    }

    showError(message) {
        console.error(message);
        // Could implement toast notifications here
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new EnergyDashboard();
});