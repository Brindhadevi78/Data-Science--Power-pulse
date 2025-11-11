import pandas as pd
import numpy as np

class CoimbatoreZoneData:
    def __init__(self):
        # Coimbatore zone characteristics
        self.zone_profiles = {
            'RS Puram': {
                'type': 'Premium Residential',
                'population_density': 'High',
                'commercial_ratio': 0.3,
                'industrial_ratio': 0.1,
                'avg_consumption_multiplier': 1.4
            },
            'Gandhipuram': {
                'type': 'Commercial Hub',
                'population_density': 'Very High',
                'commercial_ratio': 0.6,
                'industrial_ratio': 0.1,
                'avg_consumption_multiplier': 1.8
            },
            'Peelamedu': {
                'type': 'IT/Residential Mix',
                'population_density': 'High',
                'commercial_ratio': 0.4,
                'industrial_ratio': 0.2,
                'avg_consumption_multiplier': 1.3
            },
            'Saravanampatti': {
                'type': 'Emerging IT Hub',
                'population_density': 'Medium',
                'commercial_ratio': 0.5,
                'industrial_ratio': 0.2,
                'avg_consumption_multiplier': 1.2
            },
            'Singanallur': {
                'type': 'Industrial Zone',
                'population_density': 'Medium',
                'commercial_ratio': 0.2,
                'industrial_ratio': 0.6,
                'avg_consumption_multiplier': 2.1
            },
            'Podanur': {
                'type': 'Textile Industrial',
                'population_density': 'Medium',
                'commercial_ratio': 0.1,
                'industrial_ratio': 0.7,
                'avg_consumption_multiplier': 2.3
            },
            'Kalapatti': {
                'type': 'Airport/Industrial',
                'population_density': 'Low',
                'commercial_ratio': 0.3,
                'industrial_ratio': 0.4,
                'avg_consumption_multiplier': 1.6
            },
            'Ukkadam': {
                'type': 'Dense Residential',
                'population_density': 'Very High',
                'commercial_ratio': 0.2,
                'industrial_ratio': 0.1,
                'avg_consumption_multiplier': 1.1
            },
            'Town Hall': {
                'type': 'Old Commercial',
                'population_density': 'High',
                'commercial_ratio': 0.5,
                'industrial_ratio': 0.2,
                'avg_consumption_multiplier': 1.0
            },
            'Vadavalli': {
                'type': 'Suburban Residential',
                'population_density': 'Medium',
                'commercial_ratio': 0.2,
                'industrial_ratio': 0.1,
                'avg_consumption_multiplier': 0.9
            }
        }
    
    def get_zone_multiplier(self, zone, building_type):
        profile = self.zone_profiles.get(zone, {})
        base_multiplier = profile.get('avg_consumption_multiplier', 1.0)
        
        # Adjust based on building type prevalence in zone
        if building_type == 'Commercial':
            return base_multiplier * profile.get('commercial_ratio', 0.3)
        elif building_type == 'Industrial':
            return base_multiplier * profile.get('industrial_ratio', 0.2)
        else:  # Residential
            residential_ratio = 1 - profile.get('commercial_ratio', 0.3) - profile.get('industrial_ratio', 0.2)
            return base_multiplier * residential_ratio
    
    def get_zone_info(self):
        return pd.DataFrame.from_dict(self.zone_profiles, orient='index')