import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random
from coimbatore_zones import CoimbatoreZoneData

class EnergyDataGenerator:
    def __init__(self):
        # Top 5 Coimbatore zones (reduced for smaller dataset)
        self.zones = ['RS Puram', 'Gandhipuram', 'Peelamedu', 'Singanallur', 'Podanur']
        self.building_types = ['Residential', 'Commercial', 'Industrial']
        self.appliances = {
            'Residential': ['AC', 'Fan', 'Refrigerator', 'TV', 'Lighting', 'Water Heater'],
            'Commercial': ['HVAC', 'Lighting', 'Computers', 'Elevators', 'Security', 'Signage'],
            'Industrial': ['Motors', 'Compressors', 'Textile Machines', 'Conveyor', 'Lighting', 'Pumps']
        }
        self.zone_data = CoimbatoreZoneData()
        
    def generate_dataset(self, days=7, buildings_per_zone=5):
        data = []
        # Use 2024 dates only
        start_date = datetime(2024, 1, 1)
        
        for day in range(days):
            current_date = start_date + timedelta(days=day)
            # Ensure we stay in 2024
            if current_date.year != 2024:
                break
            
            for zone in self.zones:
                for building_type in self.building_types:
                    for building_id in range(buildings_per_zone):
                        for appliance in self.appliances[building_type]:
                            # Realistic power ratings and usage patterns
                            power_rating = self._get_power_rating(appliance, building_type)
                            hours_used = self._get_usage_hours(appliance, building_type, current_date.weekday())
                            
                            # Apply Coimbatore zone-specific multiplier
                            zone_multiplier = self.zone_data.get_zone_multiplier(zone, building_type)
                            consumption = power_rating * hours_used * zone_multiplier
                            
                            data.append({
                                'date': current_date.strftime('%Y-%m-%d'),
                                'zone': zone,
                                'building_type': building_type,
                                'building_id': f"{zone}_{building_type}_{building_id}",
                                'appliance': appliance,
                                'power_rating_kw': power_rating,
                                'hours_used': hours_used,
                                'consumption_kwh': consumption
                            })
        
        return pd.DataFrame(data)
    
    def _get_power_rating(self, appliance, building_type):
        # Power ratings adjusted for Coimbatore climate and usage
        ratings = {
            'AC': (1.5, 3.5), 'Fan': (0.05, 0.1), 'Refrigerator': (0.15, 0.4),
            'TV': (0.1, 0.3), 'Lighting': (0.02, 0.15), 'Water Heater': (1.0, 2.0),
            'HVAC': (8, 40), 'Computers': (0.3, 0.8), 'Elevators': (5, 15), 
            'Security': (0.5, 2), 'Signage': (0.2, 1.0),
            'Motors': (30, 150), 'Compressors': (25, 80), 'Textile Machines': (50, 300),
            'Conveyor': (15, 60), 'Pumps': (10, 50)
        }
        
        min_power, max_power = ratings.get(appliance, (1, 5))
        multiplier = {'Residential': 1, 'Commercial': 3, 'Industrial': 10}
        
        return round(random.uniform(min_power, max_power) * multiplier[building_type], 2)
    
    def _get_usage_hours(self, appliance, building_type, weekday):
        # Coimbatore usage patterns (hot climate, textile industry focus)
        base_hours = {
            'Residential': {'AC': 10, 'Fan': 16, 'Refrigerator': 24, 'TV': 6, 'Lighting': 8, 'Water Heater': 2},
            'Commercial': {'HVAC': 14, 'Lighting': 12, 'Computers': 9, 'Elevators': 14, 'Security': 24, 'Signage': 12},
            'Industrial': {'Motors': 18, 'Compressors': 16, 'Textile Machines': 20, 'Conveyor': 18, 'Lighting': 14, 'Pumps': 12}
        }
        
        hours = base_hours[building_type].get(appliance, 8)
        
        # Weekend reduction for commercial/industrial
        if weekday >= 5 and building_type in ['Commercial', 'Industrial']:
            hours *= 0.3
            
        # Add random variation
        hours *= random.uniform(0.7, 1.3)
        
        return round(min(hours, 24), 1)

if __name__ == "__main__":
    generator = EnergyDataGenerator()
    # Generate 2024 dataset: 30 days, 3 buildings per zone
    df = generator.generate_dataset(days=30, buildings_per_zone=3)
    
    # Create data directory if it doesn't exist
    import os
    os.makedirs('../backend/data', exist_ok=True)
    
    df.to_csv('../backend/data/energy_data.csv', index=False)
    print(f"Generated {len(df):,} records for 2024")
    print(f"Date range: {df['date'].min()} to {df['date'].max()}")
    print(f"Dataset size: {len(df) * 8 / 1024:.1f} KB")
    print("2024 dataset ready for dashboard!")