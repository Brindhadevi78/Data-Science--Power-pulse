# City-Wide Energy Consumption Dashboard

## Project Overview
Analyze electricity usage across multiple city zones with real-time monitoring, forecasting, and visualization capabilities.

## Features
- Appliance-level energy data collection and storage
- Zone and building type aggregation
- Anomaly detection and alerting
- Energy demand forecasting
- Interactive visualizations and heatmaps
- Advanced filtering capabilities

## Tech Stack
- **Backend**: Python (Flask/FastAPI)
- **Frontend**: HTML, CSS, JavaScript
- **Data**: SQLite/PostgreSQL
- **Visualization**: Matplotlib, Plotly, D3.js
- **ML**: scikit-learn, pandas

## Project Structure
```
DSpro2/
├── backend/
│   ├── app.py              # Main Flask application
│   ├── models/             # Data models
│   ├── services/           # Business logic
│   ├── utils/              # Helper functions
│   └── data/               # Database and datasets
├── frontend/
│   ├── static/             # CSS, JS, images
│   ├── templates/          # HTML templates
│   └── components/         # Reusable components
├── data_generation/        # Synthetic data creation
├── tests/                  # Unit tests
└── requirements.txt        # Dependencies
```

## Key Visualizations
1. **Real-time Energy Heatmap** - City zones with color-coded consumption
2. **Time Series Charts** - Daily/weekly/monthly trends
3. **Comparative Bar Charts** - Zone and building type comparisons
4. **Anomaly Detection Plots** - Spike identification
5. **Forecast Dashboards** - Predictive analytics
6. **Appliance Breakdown** - Pie charts and treemaps