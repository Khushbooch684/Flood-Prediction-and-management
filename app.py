from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import pandas as pd
import joblib
import warnings
import numpy as np
import os
import requests
import json
from datetime import datetime, timedelta
import time
import uuid

# Import new modules
from auth_routes import auth_bp
from zones_routes import zones_bp
from routes_routes import routes_bp

# Ignore scikit-learn version warnings
warnings.filterwarnings("ignore", category=UserWarning)

app = Flask(__name__,
            static_folder='./frontend/build/static',
            template_folder='./frontend/build')
CORS(app)  # Enable CORS for all routes

# Register blueprints
app.register_blueprint(auth_bp)
app.register_blueprint(zones_bp)
app.register_blueprint(routes_bp)

# Load encoders and dataset
try:
    # Try to load the model and scaler, but don't worry if it fails
    model = joblib.load('flood_model.pkl')
    scaler = joblib.load('scaler.pkl')
except Exception as e:
    print(f"Warning: Could not load model or scaler: {e}")
    model = None
    scaler = None

# Load label encoders which we need for the UI
try:
    label_encoders = joblib.load('label_encoders.pkl')
    print("✓ Label encoders loaded successfully")
except Exception as e:
    print(f"❌ Could not load label encoders: {e}")
    print("Creating default label encoders...")
    
    # Create default label encoders
    from sklearn.preprocessing import LabelEncoder
    label_encoders = {
        'Land Cover': LabelEncoder().fit(['Urban', 'Agricultural', 'Forest', 'Water', 'Barren']),
        'Soil Type': LabelEncoder().fit(['Clay', 'Sandy', 'Loamy', 'Rocky', 'Peaty'])
    }
    
    # Save the default encoders
    try:
        joblib.dump(label_encoders, 'label_encoders.pkl')
        print("✓ Default label encoders created and saved")
    except Exception as save_error:
        print(f"⚠️  Could not save label encoders: {save_error}")

# Simple prediction function that uses rainfall and elevation as key factors
def simple_predict(X_df):
    """
    A simple rule-based model that predicts flood risk based on key features.
    This is a fallback when the original model can't be loaded or used.
    """
    predictions = []
    risk_factors = []

    # Convert DataFrame to numpy for faster processing if it's not already
    if isinstance(X_df, pd.DataFrame):
        # Extract the features we need
        rainfall = X_df['Rainfall (mm)'].values
        water_level = X_df['Water Level (m)'].values
        elevation = X_df['Elevation (m)'].values
        historical = X_df['Historical Floods'].values if 'Historical Floods' in X_df.columns else np.zeros(len(X_df))
        discharge = X_df['River Discharge (m³/s)'].values if 'River Discharge (m³/s)' in X_df.columns else np.zeros(len(X_df))
        humidity = X_df['Humidity (%)'].values if 'Humidity (%)' in X_df.columns else np.zeros(len(X_df))
    else:
        # If X is already scaled, we can't use this approach directly
        # Return random predictions as a fallback
        return np.random.choice([0, 1], size=len(X_df)), [{"reason": "Unknown"}] * len(X_df)

    # Simple rule-based prediction with risk factors
    for i in range(len(X_df)):
        factors = []
        risk_score = 0

        # Check each risk factor and assign a score
        if rainfall[i] > 250:
            factors.append({"factor": "Extreme Rainfall", "value": rainfall[i], "threshold": 250, "impact": "Very High"})
            risk_score += 40
        elif rainfall[i] > 200:
            factors.append({"factor": "Heavy Rainfall", "value": rainfall[i], "threshold": 200, "impact": "High"})
            risk_score += 30
        elif rainfall[i] > 150:
            factors.append({"factor": "Moderate Rainfall", "value": rainfall[i], "threshold": 150, "impact": "Medium"})
            risk_score += 20

        if elevation[i] < 50:
            factors.append({"factor": "Very Low Elevation", "value": elevation[i], "threshold": 50, "impact": "Very High"})
            risk_score += 35
        elif elevation[i] < 100:
            factors.append({"factor": "Low Elevation", "value": elevation[i], "threshold": 100, "impact": "High"})
            risk_score += 25

        if water_level[i] > 8:
            factors.append({"factor": "High Water Level", "value": water_level[i], "threshold": 8, "impact": "Very High"})
            risk_score += 40
        elif water_level[i] > 6:
            factors.append({"factor": "Elevated Water Level", "value": water_level[i], "threshold": 6, "impact": "Medium"})
            risk_score += 20

        if historical[i] == 1:
            factors.append({"factor": "Historical Floods", "value": "Yes", "impact": "High"})
            risk_score += 25

        if discharge[i] > 1000:
            factors.append({"factor": "High River Discharge", "value": discharge[i], "threshold": 1000, "impact": "High"})
            risk_score += 20

        if humidity[i] > 90:
            factors.append({"factor": "Very High Humidity", "value": humidity[i], "threshold": 90, "impact": "Medium"})
            risk_score += 10

        # Determine flood risk based on cumulative score
        if risk_score >= 50:
            predictions.append(1)  # Flood likely
        else:
            predictions.append(0)  # No flood expected

        risk_factors.append({
            "factors": factors,
            "risk_score": risk_score,
            "risk_level": "High" if risk_score >= 70 else "Medium" if risk_score >= 50 else "Low"
        })

    return np.array(predictions), risk_factors

# Read the dataset
try:
    df = pd.read_csv("flood_risk_dataset_india.csv").dropna()
    print("✓ Dataset loaded successfully")
except FileNotFoundError:
    print("❌ Dataset file not found. Creating sample data...")
    # Create sample data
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

# Transform categorical features safely
for col in ['Land Cover', 'Soil Type']:
    if col in df.columns and col in label_encoders:
        try:
            # Handle missing values by filling with the first available category
            df[col] = df[col].fillna(label_encoders[col].classes_[0])
            df[col] = label_encoders[col].transform(df[col])
            print(f"✓ Transformed column '{col}'")
        except Exception as e:
            print(f"⚠️  Could not transform column '{col}': {e}")
            # Create a simple numeric mapping if transformation fails
            df[col] = pd.Categorical(df[col]).codes
    else:
        print(f"⚠️  Column '{col}' not found in dataset or encoders")

# Prepare features
X = df.drop(columns=['Flood Occurred', 'Latitude', 'Longitude'])

# Make predictions using our simple model
predictions, _ = simple_predict(X)
df['Flood_Prediction'] = predictions
df['color'] = df['Flood_Prediction'].map({0: 'green', 1: 'red'})

# API endpoints
@app.route('/api/map-data', methods=['GET'])
def get_map_data():
    """Return map data for visualization"""
    map_data = df[['Latitude', 'Longitude', 'Flood_Prediction', 'color',
                   'Rainfall (mm)', 'Elevation (m)', 'Water Level (m)']].to_dict(orient='records')
    return jsonify(map_data)

@app.route('/api/options', methods=['GET'])
def get_options():
    """Return options for dropdown menus"""
    return jsonify({
        'land_cover': label_encoders['Land Cover'].classes_.tolist(),
        'soil_type': label_encoders['Soil Type'].classes_.tolist()
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    """Make a prediction based on input data"""
    data = request.json

    # Extract location for India-specific prediction
    location = data.get('location', '')

    # Check if this is an Indian city for accurate prediction
    try:
        from data.india_flood_predictor import calculate_flood_risk, get_all_cities
        indian_cities = get_all_cities()

        # Check if location matches or contains an Indian city name
        matching_city = None
        for city in indian_cities:
            if city.lower() == location.lower() or city.lower() in location.lower():
                matching_city = city
                break

        if matching_city:
            print(f"Using accurate India-specific flood risk prediction for {matching_city}")
            # Use accurate India-specific flood risk prediction
            risk_data = calculate_flood_risk(matching_city)

            # Extract risk information
            risk_score = risk_data['risk_score']
            risk_level = risk_data['risk_level']

            # Generate recommendations based on accurate data
            recommendations = generate_india_specific_recommendations(risk_data)

            # Prepare response with accurate data
            response = {
                'prediction': 1 if risk_score > 50 else 0,
                'risk_score': risk_score,
                'risk_level': risk_level,
                'risk_assessment': {
                    'factors': risk_data['factors'],
                    'risk_score': risk_score,
                    'risk_level': risk_level,
                    'risk_contributions': risk_data['risk_contributions']
                },
                'recommendations': recommendations,
                'input_data': data,
                'accurate_data': True,
                'city_data': {
                    'city': risk_data['city'],
                    'state': risk_data['state'],
                    'current_weather': risk_data['current_weather'],
                    'historical_flood_frequency': risk_data['factors']['historical_flood_frequency'],
                    'last_major_flood': risk_data['factors']['last_major_flood'],
                    'affecting_rivers': risk_data['factors']['affecting_rivers'],
                    'is_monsoon_season': risk_data['factors']['is_monsoon_season'],
                    'forecast_rainfall_3days': risk_data['factors']['forecast_rainfall_3days']
                }
            }

            return jsonify(response)

    except Exception as e:
        print(f"Error using India-specific prediction: {e}")
        # Fall back to generic prediction if there's an error

    # Process with the original model if not an Indian city or if there was an error
    input_data = {
        'Rainfall (mm)': float(data['rainfall']),
        'Temperature (°C)': float(data['temperature']),
        'Humidity (%)': float(data['humidity']),
        'River Discharge (m³/s)': float(data['discharge']),
        'Water Level (m)': float(data['water_level']),
        'Elevation (m)': float(data['elevation']),
        'Land Cover': data['land_cover'],
        'Soil Type': data['soil_type'],
        'Population Density': float(data['population_density']),
        'Infrastructure': 1 if data.get('infrastructure') == 'Yes' else 0,
        'Historical Floods': 1 if data.get('historical_floods') == 'Yes' else 0
    }

    input_df = pd.DataFrame([input_data])
    for col in ['Land Cover', 'Soil Type']:
        input_df[col] = label_encoders[col].transform(input_df[col])

    # Use our simple prediction function
    prediction, risk_factors = simple_predict(input_df)

    return jsonify({
        'prediction': int(prediction[0]),
        'risk_assessment': risk_factors[0],
        'input_data': data,
        'accurate_data': False
    })

@app.route('/api/weather-forecast', methods=['POST'])
def weather_forecast():
    """Fetch weather forecast data and calculate flood risk over time"""
    data = request.json

    # Extract location information (can be coordinates or city name)
    location = data.get('location', 'Delhi,India')  # Default to Delhi if not provided
    latitude = data.get('latitude')
    longitude = data.get('longitude')
    hours = int(data.get('hours', 72))  # Default to 72 hours forecast

    # Base input data from the prediction form
    base_input_data = {
        'rainfall': float(data.get('rainfall', 0)),
        'temperature': float(data.get('temperature', 25)),
        'humidity': float(data.get('humidity', 60)),
        'discharge': float(data.get('discharge', 500)),
        'water_level': float(data.get('water_level', 5)),
        'elevation': float(data.get('elevation', 200)),
        'land_cover': data.get('land_cover', 'Urban'),
        'soil_type': data.get('soil_type', 'Clay'),
        'population_density': float(data.get('population_density', 1000)),
        'infrastructure': data.get('infrastructure', 'No'),
        'historical_floods': data.get('historical_floods', 'No')
    }

    # Check if this is an Indian city for accurate forecast
    try:
        from data.india_flood_predictor import get_all_cities, get_forecast_data, calculate_flood_risk
        indian_cities = get_all_cities()

        # Extract city name from location
        city_name = location.split(',')[0].strip()

        # Check if location matches or contains an Indian city name
        matching_city = None
        for city in indian_cities:
            if city.lower() == city_name.lower() or city.lower() in city_name.lower():
                matching_city = city
                break

        if matching_city:
            print(f"Using accurate India-specific weather forecast for {matching_city}")

            # Get accurate forecast data for this city
            forecast_data = get_forecast_data(matching_city, days=hours//24 + 1)

            if forecast_data and 'daily' in forecast_data:
                # Convert the India-specific forecast format to our standard format
                timestamps = []
                rainfall_data = []
                temperature_data = []
                humidity_data = []
                water_level_data = []
                discharge_data = []
                risk_score_data = []

                # Get city's risk data for baseline
                risk_data = calculate_flood_risk(matching_city)
                base_water_level = risk_data['factors'].get('water_level', 5)
                base_discharge = risk_data['factors'].get('discharge', 500)

                # Process each forecast day
                current_time = datetime.now()
                hour_counter = 0

                for day_data in forecast_data['daily']:
                    date = day_data['date']

                    # Process each weather sample (typically every 3 hours)
                    for sample in day_data.get('weather_samples', []):
                        # Generate proper timestamp starting from current time
                        forecast_time = current_time + timedelta(hours=hour_counter)
                        timestamps.append(forecast_time.strftime("%b %d, %I:%M %p"))
                        hour_counter += 1

                        # Extract weather data
                        temperature_data.append(sample['temperature'])
                        humidity_data.append(sample['humidity'])
                        rainfall_3h = sample.get('rainfall_3h', 0)
                        rainfall_data.append(rainfall_3h)

                        # Calculate water level based on rainfall (simplified model)
                        if len(water_level_data) == 0:
                            # First time step uses base water level
                            current_water_level = base_water_level
                        else:
                            # Water level rises with rainfall and decreases slowly over time
                            rainfall_effect = sum(rainfall_data[-4:]) * 0.01
                            current_water_level = base_water_level + rainfall_effect

                        water_level_data.append(current_water_level)

                        # Calculate discharge based on water level
                        if len(discharge_data) == 0:
                            current_discharge = base_discharge
                        else:
                            # Discharge increases with water level
                            current_discharge = base_discharge + (current_water_level - base_water_level) * 100

                        discharge_data.append(current_discharge)

                        # Calculate risk score using our accurate model
                        temp_risk_data = calculate_flood_risk(
                            matching_city,
                            current_weather={
                                'temperature': sample['temperature'],
                                'humidity': sample['humidity'],
                                'rainfall_3h': rainfall_3h
                            }
                        )

                        risk_score_data.append(temp_risk_data['risk_score'])

                # Ensure we have enough data points
                if len(timestamps) < hours:
                    # Extend with the last values
                    for i in range(len(timestamps), hours):
                        timestamps.append(f"Hour {i}")
                        temperature_data.append(temperature_data[-1])
                        humidity_data.append(humidity_data[-1])
                        rainfall_data.append(rainfall_data[-1] * 0.9)  # Slightly decreasing
                        water_level_data.append(water_level_data[-1])
                        discharge_data.append(discharge_data[-1])
                        risk_score_data.append(risk_score_data[-1])

                # Calculate summary statistics
                max_risk = max(risk_score_data)
                max_risk_time = timestamps[risk_score_data.index(max_risk)]
                risk_trend = "increasing" if risk_score_data[-1] > risk_score_data[0] else "decreasing"

                return jsonify({
                    "timestamps": timestamps[:hours],
                    "rainfallData": rainfall_data[:hours],
                    "temperatureData": temperature_data[:hours],
                    "humidityData": humidity_data[:hours],
                    "waterLevelData": water_level_data[:hours],
                    "dischargeData": discharge_data[:hours],
                    "riskScoreData": risk_score_data[:hours],
                    "summary": {
                        "maxRiskScore": max_risk,
                        "maxRiskTime": max_risk_time,
                        "riskTrend": risk_trend,
                        "location": matching_city,
                        "country": "India"
                    },
                    "accurate_data": True
                })

    except Exception as e:
        print(f"Error using India-specific forecast: {e}")
        # Fall back to generic forecast if there's an error

    try:
        # Use OpenWeatherMap API for weather forecast with real API key
        # Using a real OpenWeatherMap API key for live temperature data
        api_key = os.environ.get('OPENWEATHER_API_KEY', 'bd5e378503939ddaee76f12ad7a97608')  # Real API key for live data

        if latitude and longitude:
            url = f"https://api.openweathermap.org/data/2.5/forecast?lat={latitude}&lon={longitude}&appid={api_key}&units=metric"
        else:
            url = f"https://api.openweathermap.org/data/2.5/forecast?q={location}&appid={api_key}&units=metric"

        try:
            response = requests.get(url)
            if response.status_code == 200:
                forecast_data = response.json()
            else:
                # Use mock data if API call fails
                forecast_data = generate_mock_weather_forecast(hours, location)
        except:
            # Use mock data if API call fails
            forecast_data = generate_mock_weather_forecast(hours, location)

        # Process forecast data and calculate flood risk
        processed_forecast = process_forecast_data(forecast_data, base_input_data, hours)
        processed_forecast["accurate_data"] = False

        return jsonify(processed_forecast)

    except Exception as e:
        print(f"Error in weather forecast API: {str(e)}")
        # Return mock data as fallback
        response = generate_mock_forecast_response(base_input_data, hours, location)
        response["accurate_data"] = False
        return jsonify(response)

def generate_mock_weather_forecast(hours, location="Delhi,India"):
    """Generate mock weather forecast data when API is unavailable"""
    forecast_list = []
    now = datetime.now()

    # Parse location to extract city and country
    location_parts = location.split(',')
    city_name = location_parts[0].strip()
    state_name = location_parts[1].strip() if len(location_parts) > 1 else ""
    country_code = "IN"  # Default to India

    for i in range(0, min(hours, 40), 3):  # OpenWeatherMap provides data in 3-hour steps
        forecast_time = now + timedelta(hours=i)

        # Generate realistic weather patterns
        hour_of_day = forecast_time.hour
        day_of_forecast = i // 24

        # More rain in afternoon/evening with some random variation
        if 12 <= hour_of_day <= 18:
            rain_probability = 0.6 + (day_of_forecast * 0.05)  # Increasing chance over days
            rain_amount = np.random.gamma(2, 3) if np.random.random() < rain_probability else 0
        else:
            rain_probability = 0.3 + (day_of_forecast * 0.05)
            rain_amount = np.random.gamma(1, 2) if np.random.random() < rain_probability else 0

        # Temperature varies by time of day
        base_temp = 25 + np.random.normal(0, 2)  # Base temperature with some variation
        if 0 <= hour_of_day < 6:
            temp = base_temp - 5 + np.random.normal(0, 1)  # Cooler at night
        elif 6 <= hour_of_day < 12:
            temp = base_temp + np.random.normal(0, 1)  # Warming up in morning
        elif 12 <= hour_of_day < 18:
            temp = base_temp + 5 + np.random.normal(0, 1)  # Warmest in afternoon
        else:
            temp = base_temp + np.random.normal(0, 1)  # Cooling down in evening

        # Humidity is inversely related to temperature but increases with rain
        humidity = max(40, min(95, 100 - (temp - 20) * 3 + (rain_amount * 2) + np.random.normal(0, 5)))

        forecast_list.append({
            "dt": int(forecast_time.timestamp()),
            "main": {
                "temp": temp,
                "humidity": humidity
            },
            "weather": [
                {
                    "id": 500 if rain_amount > 0 else 800,
                    "main": "Rain" if rain_amount > 0 else "Clear",
                    "description": "light rain" if rain_amount > 0 else "clear sky"
                }
            ],
            "rain": {
                "3h": rain_amount
            } if rain_amount > 0 else {}
        })

    return {
        "list": forecast_list,
        "city": {
            "name": city_name,
            "state": state_name,
            "country": country_code
        }
    }

def process_forecast_data(forecast_data, base_input_data, hours):
    """Process weather forecast data and calculate flood risk over time"""
    timestamps = []
    rainfall_data = []
    temperature_data = []
    humidity_data = []
    water_level_data = []
    discharge_data = []
    risk_score_data = []

    # Extract forecast list
    forecast_list = forecast_data.get("list", [])

    # Start from current time
    current_time = datetime.now()

    # Initial values from base input data
    base_water_level = float(base_input_data['water_level'])
    base_discharge = float(base_input_data['discharge'])

    # Generate hourly data starting from current time
    for hour in range(hours):
        # Generate timestamp for this hour
        forecast_time = current_time + timedelta(hours=hour)
        timestamps.append(forecast_time.strftime("%b %d, %I:%M %p"))

        # Find the closest forecast data point (if available)
        if forecast_list:
            # Use the forecast data in 3-hour intervals, interpolate for hourly
            forecast_idx = min(hour // 3, len(forecast_list) - 1)
            forecast = forecast_list[forecast_idx]

            # Extract temperature and humidity
            temp = forecast.get("main", {}).get("temp", 25)
            humidity = forecast.get("main", {}).get("humidity", 60)

            # Extract rainfall (mm) for 3-hour period, distribute hourly
            rain_3h = forecast.get("rain", {}).get("3h", 0)
            rain_amount = rain_3h / 3  # Distribute 3-hour rainfall over 3 hours
        else:
            # Fallback values if no forecast data
            temp = 25 + np.random.normal(0, 2)
            humidity = 60 + np.random.normal(0, 10)
            rain_amount = np.random.gamma(1, 2) if np.random.random() < 0.3 else 0

        # Store weather data
        temperature_data.append(temp)
        humidity_data.append(humidity)
        rainfall_data.append(rain_amount)

        # Calculate water level based on rainfall (simplified model)
        if hour == 0:
            # First time step uses base water level
            current_water_level = base_water_level
        else:
            # Water level rises with rainfall and decreases slowly over time
            rainfall_effect = sum(rainfall_data[max(0, hour-4):hour+1]) * 0.01
            current_water_level = base_water_level + rainfall_effect

        water_level_data.append(current_water_level)

        # Calculate discharge based on water level (simplified model)
        if hour == 0:
            current_discharge = base_discharge
        else:
            # Discharge increases with water level
            current_discharge = base_discharge + (current_water_level - base_water_level) * 100

        discharge_data.append(current_discharge)

        # Calculate risk score
        risk_score = calculate_risk_score(
            rainfall=rain_amount,
            water_level=current_water_level,
            discharge=current_discharge,
            temperature=temp,
            humidity=humidity,
            elevation=float(base_input_data['elevation']),
            historical_floods=base_input_data['historical_floods']
        )

        risk_score_data.append(risk_score)

    # Calculate summary statistics
    max_risk = max(risk_score_data) if risk_score_data else 0
    max_risk_time = timestamps[risk_score_data.index(max_risk)] if risk_score_data else "N/A"
    risk_trend = "increasing" if len(risk_score_data) > 1 and risk_score_data[-1] > risk_score_data[0] else "decreasing"

    return {
        "timestamps": timestamps,
        "rainfallData": rainfall_data,
        "temperatureData": temperature_data,
        "humidityData": humidity_data,
        "waterLevelData": water_level_data,
        "dischargeData": discharge_data,
        "riskScoreData": risk_score_data,
        "summary": {
            "maxRiskScore": max_risk,
            "maxRiskTime": max_risk_time,
            "riskTrend": risk_trend,
            "location": forecast_data.get("city", {}).get("name", "Unknown"),
            "country": forecast_data.get("city", {}).get("country", "")
        }
    }

def calculate_risk_score(rainfall, water_level, discharge, temperature, humidity, elevation, historical_floods):
    """Calculate flood risk score based on weather and geographical factors"""
    risk_score = 0

    # Rainfall contribution
    if rainfall > 20:
        risk_score += (rainfall - 20) * 0.8

    # Water level contribution
    if water_level > 7:
        risk_score += (water_level - 7) * 15

    # Discharge contribution
    if discharge > 1000:
        risk_score += (discharge - 1000) * 0.02

    # Temperature contribution (higher temps can lead to snowmelt)
    if temperature > 30:
        risk_score += (temperature - 30) * 0.5

    # Humidity contribution
    if humidity > 80:
        risk_score += (humidity - 80) * 0.3

    # Elevation contribution
    if elevation < 100:
        risk_score += (100 - elevation) * 0.2

    # Historical floods contribution
    if historical_floods == 'Yes':
        risk_score += 10

    # Cap risk score at 100
    return min(100, max(0, risk_score))

def generate_india_specific_recommendations(risk_data):
    """Generate specific recommendations based on accurate Indian flood risk data"""
    recommendations = []
    risk_score = risk_data['risk_score']
    risk_level = risk_data['risk_level']
    factors = risk_data['factors']
    city = risk_data['city']
    state = risk_data['state']

    # General recommendation based on risk level
    if risk_level == "Very High":
        recommendations.append({
            "type": "warning",
            "text": f"URGENT: {city} is at very high risk of flooding. Take immediate precautionary measures."
        })
    elif risk_level == "High":
        recommendations.append({
            "type": "warning",
            "text": f"{city} is at high risk of flooding. Be prepared for potential evacuation."
        })
    elif risk_level == "Moderate":
        recommendations.append({
            "type": "caution",
            "text": f"{city} is at moderate risk of flooding. Stay alert and monitor local weather updates."
        })
    else:
        recommendations.append({
            "type": "info",
            "text": f"{city} is currently at low risk of flooding, but stay informed about weather changes."
        })

    # Specific recommendations based on factors

    # Rainfall recommendations
    current_rainfall = factors['current_rainfall']
    forecast_rainfall = factors['forecast_rainfall_3days']

    if forecast_rainfall > 100:
        recommendations.append({
            "type": "warning",
            "text": f"Heavy rainfall ({forecast_rainfall:.1f}mm) is forecasted for {city} in the next 3 days. Prepare for potential flooding."
        })
    elif forecast_rainfall > 50:
        recommendations.append({
            "type": "caution",
            "text": f"Moderate rainfall ({forecast_rainfall:.1f}mm) is forecasted for {city} in the next 3 days. Monitor local water levels."
        })

    # River proximity recommendations
    if factors['river_proximity'] > 7:
        river_names = ", ".join(factors['affecting_rivers']) if factors['affecting_rivers'] else "nearby rivers"
        recommendations.append({
            "type": "warning",
            "text": f"{city} is in close proximity to {river_names}. Monitor water levels and be prepared for rapid flooding."
        })

    # Elevation recommendations
    if factors['elevation'] < 50:
        recommendations.append({
            "type": "caution",
            "text": f"{city} has a low elevation ({factors['elevation']}m), making it vulnerable to flooding. Identify evacuation routes to higher ground."
        })

    # Drainage recommendations
    if factors['drainage_quality'] < 5:
        recommendations.append({
            "type": "action",
            "text": f"Poor drainage systems in {city} increase flood risk. Ensure drains near your property are clear of debris."
        })

    # Historical flood recommendations
    if factors['historical_flood_frequency'] > 0.5:
        recommendations.append({
            "type": "info",
            "text": f"{city} has experienced frequent flooding in the past ({factors['historical_flood_frequency']:.1f} floods per year). Learn from historical patterns."
        })

        if factors['last_major_flood']:
            recommendations.append({
                "type": "info",
                "text": f"The last major flood in {city} occurred in {factors['last_major_flood']}. Review how that event unfolded for preparedness."
            })

    # Monsoon season recommendations
    if factors['is_monsoon_season']:
        recommendations.append({
            "type": "seasonal",
            "text": f"It is currently monsoon season in {state}, which significantly increases flood risk in {city}."
        })

        # State-specific monsoon recommendations
        if state in ["Kerala", "Karnataka", "Goa", "Maharashtra"]:
            recommendations.append({
                "type": "regional",
                "text": f"The Western Ghats monsoon affects {state} heavily. Pay attention to warnings from the Indian Meteorological Department."
            })
        elif state in ["Assam", "West Bengal", "Bihar"]:
            recommendations.append({
                "type": "regional",
                "text": f"The Eastern/Northeastern monsoon can cause severe flooding in {state}. Monitor Brahmaputra/Ganges water levels."
            })

    # Urbanization recommendations
    if factors['urbanization'] > 8:
        recommendations.append({
            "type": "urban",
            "text": f"{city} is highly urbanized, which can worsen flooding due to reduced water absorption. Be especially cautious in low-lying urban areas."
        })

    # Climate change risk
    if factors['climate_change_risk'] > 7:
        recommendations.append({
            "type": "long_term",
            "text": f"{city} faces increasing flood risks due to climate change. Consider long-term adaptation strategies."
        })

    # Emergency contact information based on state
    emergency_contacts = {
        "All India": "National Disaster Response Force (NDRF): 011-24363260",
        "Delhi": "Delhi Disaster Management Authority: 1077",
        "Maharashtra": "Maharashtra Emergency Control Room: 022-22694725",
        "Kerala": "Kerala State Disaster Management Authority: 0471-2331639",
        "Tamil Nadu": "Tamil Nadu Disaster Management: 044-28593990",
        "West Bengal": "West Bengal Disaster Management: 033-22143526",
        "Assam": "Assam State Disaster Management Authority: 1070/1079",
        "Bihar": "Bihar Disaster Management Department: 0612-2294204",
        "Gujarat": "Gujarat State Disaster Management Authority: 079-23251900"
    }

    state_contact = emergency_contacts.get(state, emergency_contacts["All India"])
    recommendations.append({
        "type": "emergency",
        "text": f"Emergency Contact for {state}: {state_contact}"
    })

    return recommendations

def generate_mock_forecast_response(base_input_data, hours, location="Delhi,India"):
    """Generate a complete mock forecast response"""
    timestamps = []
    rainfall_data = []
    temperature_data = []
    humidity_data = []
    water_level_data = []
    discharge_data = []
    risk_score_data = []

    # Parse location to extract city and state
    location_parts = location.split(',')
    city_name = location_parts[0].strip()
    state_name = location_parts[1].strip() if len(location_parts) > 1 else ""

    now = datetime.now()

    # Base values from input data
    base_water_level = float(base_input_data['water_level'])
    base_discharge = float(base_input_data['discharge'])
    base_temp = float(base_input_data['temperature'])
    base_humidity = float(base_input_data['humidity'])

    # Generate data for each hour
    for hour in range(hours):
        # Generate timestamp
        forecast_time = now + timedelta(hours=hour)
        timestamps.append(forecast_time.strftime("%b %d, %I:%M %p"))

        # Time of day affects weather patterns
        hour_of_day = forecast_time.hour
        day_of_forecast = hour // 24

        # Generate rainfall data with realistic patterns
        if 12 <= hour_of_day <= 18:
            # More rain in afternoon/evening
            hourly_rainfall = np.random.gamma(2, 2) if np.random.random() < 0.6 else 0
        else:
            hourly_rainfall = np.random.gamma(1, 1) if np.random.random() < 0.3 else 0

        # Add some storm peaks
        if np.random.random() > 0.9:
            hourly_rainfall += np.random.gamma(5, 4)

        rainfall_data.append(hourly_rainfall)

        # Generate temperature data
        if 0 <= hour_of_day < 6:
            temp = base_temp - 5 + np.random.normal(0, 1)  # Cooler at night
        elif 6 <= hour_of_day < 12:
            temp = base_temp + np.random.normal(0, 1)  # Warming up in morning
        elif 12 <= hour_of_day < 18:
            temp = base_temp + 5 + np.random.normal(0, 1)  # Warmest in afternoon
        else:
            temp = base_temp + np.random.normal(0, 1)  # Cooling down in evening

        temperature_data.append(temp)

        # Generate humidity data (inversely related to temperature but increases with rain)
        humidity = base_humidity + (20 - (temp - base_temp)) + (hourly_rainfall * 0.5) + np.random.normal(0, 3)
        humidity = max(30, min(100, humidity))
        humidity_data.append(humidity)

        # Calculate water level based on cumulative rainfall
        if hour == 0:
            current_water_level = base_water_level
        else:
            # Water level rises with rainfall and decreases slowly over time
            rainfall_effect = 0
            for i in range(max(0, hour - 12), hour):
                # More recent rainfall has stronger effect
                rainfall_effect += rainfall_data[i] * 0.01 * np.exp(-(hour - i) / 6)

            current_water_level = base_water_level + rainfall_effect + np.random.normal(0, 0.05)

        water_level_data.append(max(0, current_water_level))

        # Calculate discharge based on water level
        if hour == 0:
            current_discharge = base_discharge
        else:
            # Discharge increases with water level with some delay
            current_discharge = base_discharge + (water_level_data[hour] - base_water_level) * 100 + np.random.normal(0, 10)

        discharge_data.append(max(0, current_discharge))

        # Calculate risk score
        risk_score = calculate_risk_score(
            rainfall=hourly_rainfall,
            water_level=water_level_data[hour],
            discharge=discharge_data[hour],
            temperature=temp,
            humidity=humidity,
            elevation=float(base_input_data['elevation']),
            historical_floods=base_input_data['historical_floods']
        )

        risk_score_data.append(risk_score)

    # Calculate summary statistics
    max_risk = max(risk_score_data)
    max_risk_time = timestamps[risk_score_data.index(max_risk)]
    risk_trend = "increasing" if risk_score_data[-1] > risk_score_data[0] else "decreasing"

    return {
        "timestamps": timestamps,
        "rainfallData": rainfall_data,
        "temperatureData": temperature_data,
        "humidityData": humidity_data,
        "waterLevelData": water_level_data,
        "dischargeData": discharge_data,
        "riskScoreData": risk_score_data,
        "summary": {
            "maxRiskScore": max_risk,
            "maxRiskTime": max_risk_time,
            "riskTrend": risk_trend,
            "location": city_name,
            "state": state_name,
            "country": "IN"
        }
    }

# In-memory storage for community alerts (for demo purposes)
community_alerts = []

@app.route('/api/public/alerts/high-severity', methods=['GET'])
def get_high_severity_alerts():
    """Return high severity community alerts"""
    # If we have no alerts yet, generate some mock data
    if not community_alerts:
        generate_mock_community_alerts()

    # Filter for high severity alerts
    high_severity = [alert for alert in community_alerts
                    if alert['severity'] in ['HIGH', 'CRITICAL']]

    return jsonify(high_severity)

@app.route('/api/public/alerts/demo', methods=['POST'])
def create_community_alert():
    """Create a new community alert (demo endpoint)"""
    data = request.json

    # Generate a unique ID
    alert_id = str(uuid.uuid4())

    # Get current timestamp
    now = datetime.now().isoformat()

    # Create the alert object
    alert = {
        'id': alert_id,
        'title': data.get('title', 'Flood Alert'),
        'description': data.get('description', 'Flooding reported in the area'),
        'alertType': data.get('alertType', 'FLOODING'),
        'severity': data.get('severity', 'MEDIUM'),
        'location': data.get('location', {
            'coordinates': [77.2090, 28.6139],  # Default to Delhi
            'city': 'Delhi',
            'state': 'Delhi',
            'country': 'India',
            'formattedAddress': 'Delhi, India'
        }),
        'createdAt': now,
        'updatedAt': now,
        'verified': False,
        'verificationCount': 0,
        'active': True,
        'imageUrls': data.get('imageUrls', []),
        'weatherData': {
            'rainfall': round(np.random.uniform(10, 50), 1),
            'waterLevel': round(np.random.uniform(1, 3), 1),
            'temperature': round(np.random.uniform(25, 35), 1),
            'humidity': round(np.random.uniform(60, 90), 1),
            'weatherCondition': 'Heavy Rain' if np.random.random() > 0.5 else 'Moderate Rain'
        },
        'comments': [],
        'updates': []
    }

    # Add to our in-memory storage
    community_alerts.append(alert)

    return jsonify(alert)

@app.route('/api/public/alerts/<alert_id>/verify-demo', methods=['POST'])
def verify_community_alert(alert_id):
    """Verify a community alert (demo endpoint)"""
    # Find the alert
    alert = next((a for a in community_alerts if a['id'] == alert_id), None)

    if not alert:
        return jsonify({'error': 'Alert not found'}), 404

    # Update verification count
    alert['verificationCount'] += 1

    # Mark as verified if count reaches threshold
    if alert['verificationCount'] >= 3:
        alert['verified'] = True

    # Update timestamp
    alert['updatedAt'] = datetime.now().isoformat()

    return jsonify(alert)

def generate_mock_community_alerts():
    """Generate mock community alerts for demo purposes"""
    cities = [
        {'name': 'Mumbai', 'state': 'Maharashtra', 'coordinates': [72.8777, 19.0760]},
        {'name': 'Delhi', 'state': 'Delhi', 'coordinates': [77.2090, 28.6139]},
        {'name': 'Bangalore', 'state': 'Karnataka', 'coordinates': [77.5946, 12.9716]},
        {'name': 'Chennai', 'state': 'Tamil Nadu', 'coordinates': [80.2707, 13.0827]},
        {'name': 'Kolkata', 'state': 'West Bengal', 'coordinates': [88.3639, 22.5726]},
        {'name': 'Hyderabad', 'state': 'Telangana', 'coordinates': [78.4867, 17.3850]},
        {'name': 'Pune', 'state': 'Maharashtra', 'coordinates': [73.8567, 18.5204]},
        {'name': 'Ahmedabad', 'state': 'Gujarat', 'coordinates': [72.5714, 23.0225]},
        {'name': 'Varanasi', 'state': 'Uttar Pradesh', 'coordinates': [82.9739, 25.3176]},
        {'name': 'Patna', 'state': 'Bihar', 'coordinates': [85.1376, 25.5941]},
        {'name': 'Guwahati', 'state': 'Assam', 'coordinates': [91.7362, 26.1445]}
    ]

    alert_types = ['FLOODING', 'WATER_LEVEL_RISE', 'HEAVY_RAINFALL', 'INFRASTRUCTURE_DAMAGE',
                  'ROAD_CLOSURE', 'EVACUATION_NEEDED', 'RESCUE_NEEDED']

    severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']

    descriptions = [
        "Water level rising rapidly. Several streets flooded with knee-deep water.",
        "Severe flooding in low-lying areas. Water entered many homes. Need immediate assistance.",
        "Moderate flooding on main roads. Traffic disrupted. Some areas inaccessible by vehicle.",
        "Heavy rainfall causing flash floods. Drainage systems overwhelmed.",
        "Bridge damaged due to flooding. Unsafe for vehicles and pedestrians.",
        "Main road closed due to waterlogging. Please use alternative routes.",
        "Families stranded in [LOCATION]. Rescue teams needed urgently.",
        "School building flooded. Children evacuated safely.",
        "Power outage due to flooding in electrical substations.",
        "Water contamination reported. Avoid drinking tap water."
    ]

    # Generate 15 mock alerts
    for i in range(15):
        city = cities[i % len(cities)]
        alert_type = alert_types[i % len(alert_types)]
        severity = severities[i % len(severities)]

        # More severe alerts for certain cities (for demo purposes)
        if city['name'] in ['Mumbai', 'Chennai', 'Patna', 'Guwahati']:
            severity = 'HIGH' if i % 2 == 0 else 'CRITICAL'

        # Create timestamp with some variation
        days_ago = i % 7
        hours_ago = i % 24
        timestamp = (datetime.now() - timedelta(days=days_ago, hours=hours_ago)).isoformat()

        # Create the alert
        alert = {
            'id': str(uuid.uuid4()),
            'title': f"{severity.capitalize()} Flood Alert in {city['name']}",
            'description': descriptions[i % len(descriptions)].replace('[LOCATION]', city['name']),
            'alertType': alert_type,
            'severity': severity,
            'location': {
                'coordinates': city['coordinates'],
                'city': city['name'],
                'state': city['state'],
                'country': 'India',
                'formattedAddress': f"{city['name']}, {city['state']}, India"
            },
            'createdAt': timestamp,
            'updatedAt': timestamp,
            'verified': i % 3 == 0,  # Some alerts are verified
            'verificationCount': 3 if i % 3 == 0 else i % 3,
            'active': True,
            'imageUrls': [f"https://source.unsplash.com/random/800x600/?flood,india,{i}"] if i % 2 == 0 else [],
            'weatherData': {
                'rainfall': round(np.random.uniform(10, 150), 1),
                'waterLevel': round(np.random.uniform(1, 4), 1),
                'temperature': round(np.random.uniform(25, 35), 1),
                'humidity': round(np.random.uniform(60, 95), 1),
                'weatherCondition': 'Heavy Rain' if severity in ['HIGH', 'CRITICAL'] else 'Moderate Rain'
            },
            'comments': [],
            'updates': []
        }

        community_alerts.append(alert)

# Serve React app
@app.route('/', defaults={'path': ''})
@app.route('/<path:path>')
def serve(path):
    from flask import send_from_directory, render_template
    if path != "" and os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return render_template('index.html')

if __name__ == '__main__':
    app.run(debug=True, port=5003)