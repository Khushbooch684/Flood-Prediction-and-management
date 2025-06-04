# Flood Risk Prediction Application

An interactive web application for predicting flood risk based on environmental and geographical factors.

## Features

- Interactive map showing flood risk areas
- Real-time flood risk prediction based on user input
- Detailed risk assessment with factor analysis
- Modern, responsive UI built with React and Material-UI

## Project Structure

- `app.py`: Flask backend API
- `frontend/`: React frontend application
- `flood_model.pkl`: Pre-trained machine learning model
- `scaler.pkl`: Feature scaler for the model
- `label_encoders.pkl`: Label encoders for categorical features
- `flood_risk_dataset_india.csv`: Dataset with flood risk information

## Setup Instructions

### Prerequisites

- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup

1. Create a virtual environment (optional but recommended):
   ```
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   ```

2. Install Python dependencies:
   ```
   pip install -r requirements.txt
   ```

3. Run the Flask backend:
   ```
   python app.py
   ```

### Frontend Setup

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Start the development server:
   ```
   npm start
   ```

### Production Deployment

To build the frontend for production:

1. Navigate to the frontend directory:
   ```
   cd frontend
   ```

2. Build the React app:
   ```
   npm run build
   ```

3. The Flask app is configured to serve the built React app from the `frontend/build` directory.

## API Endpoints

- `GET /api/map-data`: Returns flood risk data for map visualization
- `GET /api/options`: Returns options for dropdown menus (land cover and soil types)
- `POST /api/predict`: Makes a flood risk prediction based on input data

## Model Information

The application uses a rule-based model that considers various factors to predict flood risk:

- Rainfall
- Elevation
- Water level
- River discharge
- Historical flood data
- Humidity
- Land cover
- Soil type

Each factor contributes to a risk score, which determines the overall flood risk prediction.

## License

This project is open source and available under the MIT License.
