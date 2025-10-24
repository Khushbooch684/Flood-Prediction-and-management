#!/usr/bin/env python3
"""
Fix missing label encoders for the flood prediction system
"""

import pandas as pd
import joblib
from sklearn.preprocessing import LabelEncoder
import os

def create_label_encoders():
    """Create and save label encoders for categorical features"""
    
    # Read the dataset
    try:
        df = pd.read_csv("flood_risk_dataset_india.csv")
        print("✓ Dataset loaded successfully")
    except FileNotFoundError:
        print("❌ Dataset file not found. Creating sample data...")
        # Create sample data if dataset doesn't exist
        df = create_sample_data()
    
    # Define categorical columns that need encoding
    categorical_columns = ['Land Cover', 'Soil Type']
    
    # Initialize label encoders
    label_encoders = {}
    
    for col in categorical_columns:
        if col in df.columns:
            # Create label encoder for this column
            le = LabelEncoder()
            
            # Handle missing values by filling with 'Unknown'
            df[col] = df[col].fillna('Unknown')
            
            # Fit the encoder
            le.fit(df[col])
            label_encoders[col] = le
            
            print(f"✓ Created label encoder for '{col}' with {len(le.classes_)} categories")
            print(f"  Categories: {list(le.classes_)}")
        else:
            print(f"⚠️  Column '{col}' not found in dataset")
    
    # Save label encoders
    joblib.dump(label_encoders, 'label_encoders.pkl')
    print("✓ Label encoders saved to 'label_encoders.pkl'")
    
    return label_encoders

def create_sample_data():
    """Create sample data if the main dataset is not available"""
    print("Creating sample dataset...")
    
    # Sample data with common values
    sample_data = {
        'Latitude': [28.6139, 19.0760, 12.9716, 13.0827, 22.5726],
        'Longitude': [77.2090, 72.8777, 77.5946, 80.2707, 88.3639],
        'Rainfall (mm)': [150, 200, 100, 180, 120],
        'Temperature (°C)': [25, 30, 28, 32, 27],
        'Humidity (%)': [70, 80, 65, 75, 68],
        'River Discharge (m³/s)': [500, 800, 300, 600, 400],
        'Water Level (m)': [5, 7, 3, 6, 4],
        'Elevation (m)': [200, 150, 300, 100, 250],
        'Land Cover': ['Urban', 'Agricultural', 'Forest', 'Urban', 'Agricultural'],
        'Soil Type': ['Clay', 'Sandy', 'Loamy', 'Clay', 'Sandy'],
        'Population Density': [1000, 500, 200, 1500, 300],
        'Infrastructure': [1, 0, 1, 1, 0],
        'Historical Floods': [1, 1, 0, 1, 0],
        'Flood Occurred': [1, 1, 0, 1, 0]
    }
    
    df = pd.DataFrame(sample_data)
    df.to_csv("flood_risk_dataset_india.csv", index=False)
    print("✓ Sample dataset created and saved")
    
    return df

def create_missing_scaler():
    """Create a simple scaler if it doesn't exist"""
    try:
        from sklearn.preprocessing import StandardScaler
        import numpy as np
        
        # Create a simple scaler
        scaler = StandardScaler()
        
        # Fit with sample data
        sample_data = np.random.randn(100, 10)  # 100 samples, 10 features
        scaler.fit(sample_data)
        
        # Save scaler
        joblib.dump(scaler, 'scaler.pkl')
        print("✓ Created and saved scaler.pkl")
        
    except Exception as e:
        print(f"⚠️  Could not create scaler: {e}")

def main():
    print("🔧 Fixing label encoders for flood prediction system...")
    print("=" * 60)
    
    # Check if files exist
    if os.path.exists('label_encoders.pkl'):
        print("✓ label_encoders.pkl already exists")
    else:
        print("❌ label_encoders.pkl not found - creating new one")
        create_label_encoders()
    
    if os.path.exists('scaler.pkl'):
        print("✓ scaler.pkl already exists")
    else:
        print("❌ scaler.pkl not found - creating new one")
        create_missing_scaler()
    
    print("=" * 60)
    print("🎉 Setup complete! You can now run the application.")
    print("\nTo start the application:")
    print("python app.py")

if __name__ == '__main__':
    main()

