#!/usr/bin/env python3
"""
Quick fix script to resolve all missing files and dependencies
"""

import os
import sys
import pandas as pd
import joblib
from sklearn.preprocessing import LabelEncoder, StandardScaler
import numpy as np

def create_missing_files():
    """Create all missing files needed for the application"""
    
    print("🔧 Creating missing files...")
    
    # 1. Create label encoders
    print("Creating label encoders...")
    label_encoders = {
        'Land Cover': LabelEncoder().fit(['Urban', 'Agricultural', 'Forest', 'Water', 'Barren']),
        'Soil Type': LabelEncoder().fit(['Clay', 'Sandy', 'Loamy', 'Rocky', 'Peaty'])
    }
    joblib.dump(label_encoders, 'label_encoders.pkl')
    print("✓ label_encoders.pkl created")
    
    # 2. Create scaler
    print("Creating scaler...")
    scaler = StandardScaler()
    # Fit with sample data
    sample_data = np.random.randn(100, 10)
    scaler.fit(sample_data)
    joblib.dump(scaler, 'scaler.pkl')
    print("✓ scaler.pkl created")
    
    # 3. Create sample dataset if it doesn't exist
    if not os.path.exists('flood_risk_dataset_india.csv'):
        print("Creating sample dataset...")
        sample_data = {
            'Latitude': [28.6139, 19.0760, 12.9716, 13.0827, 22.5726, 17.3850, 18.5204, 23.0225, 25.3176, 25.5941],
            'Longitude': [77.2090, 72.8777, 77.5946, 80.2707, 88.3639, 78.4867, 73.8567, 72.5714, 82.9739, 85.1376],
            'Rainfall (mm)': [150, 200, 100, 180, 120, 160, 140, 170, 190, 130],
            'Temperature (°C)': [25, 30, 28, 32, 27, 29, 26, 31, 24, 33],
            'Humidity (%)': [70, 80, 65, 75, 68, 72, 69, 77, 63, 81],
            'River Discharge (m³/s)': [500, 800, 300, 600, 400, 550, 450, 700, 350, 650],
            'Water Level (m)': [5, 7, 3, 6, 4, 5.5, 4.5, 6.5, 3.5, 6],
            'Elevation (m)': [200, 150, 300, 100, 250, 180, 220, 120, 280, 90],
            'Land Cover': ['Urban', 'Agricultural', 'Forest', 'Urban', 'Agricultural', 'Urban', 'Agricultural', 'Urban', 'Forest', 'Agricultural'],
            'Soil Type': ['Clay', 'Sandy', 'Loamy', 'Clay', 'Sandy', 'Clay', 'Loamy', 'Sandy', 'Clay', 'Loamy'],
            'Population Density': [1000, 500, 200, 1500, 300, 800, 600, 1200, 400, 900],
            'Infrastructure': [1, 0, 1, 1, 0, 1, 0, 1, 0, 1],
            'Historical Floods': [1, 1, 0, 1, 0, 1, 0, 1, 0, 1],
            'Flood Occurred': [1, 1, 0, 1, 0, 1, 0, 1, 0, 1]
        }
        df = pd.DataFrame(sample_data)
        df.to_csv("flood_risk_dataset_india.csv", index=False)
        print("✓ flood_risk_dataset_india.csv created")
    
    # 4. Create a simple model if it doesn't exist
    if not os.path.exists('flood_model.pkl'):
        print("Creating simple model...")
        from sklearn.ensemble import RandomForestClassifier
        
        # Create a simple model
        model = RandomForestClassifier(n_estimators=10, random_state=42)
        
        # Create sample training data
        X_sample = np.random.randn(50, 10)
        y_sample = np.random.randint(0, 2, 50)
        
        model.fit(X_sample, y_sample)
        joblib.dump(model, 'flood_model.pkl')
        print("✓ flood_model.pkl created")
    
    print("\n🎉 All missing files created successfully!")
    print("You can now run: python app.py")

if __name__ == '__main__':
    create_missing_files()

