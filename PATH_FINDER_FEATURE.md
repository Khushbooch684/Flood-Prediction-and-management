# Path Finder Feature Documentation

## Overview
The Path Finder feature allows users to create routes between high-risk and low-risk flood areas on the FloodGuard map. This feature helps users understand evacuation routes and safe paths during flood emergencies.

## Features

### 1. Interactive Point Selection
- **Start Point**: Click on any high-risk area (red markers) to begin path creation
- **End Point**: Click on any low-risk area (green markers) to complete the route
- **Visual Feedback**: Clear instructions guide users through the selection process

### 2. Route Visualization
- **Route Line**: Blue route line connects the selected points
- **Distance Calculation**: Shows exact distance in kilometers
- **Travel Time**: Estimates travel time based on distance
- **Risk Assessment**: Displays risk levels of both start and end points

### 3. Path Information Panel
- **Distance**: Exact distance between selected points
- **Estimated Time**: Approximate travel time
- **Risk Levels**: Shows whether start/end points are high or low risk
- **Clear Path**: Button to reset and start over

## How to Use

### Step 1: Activate Path Finder
1. Click the **Route Icon** button in the bottom-left corner of the map
2. The button will turn blue and show "Exit Path Finder" tooltip
3. Instructions will appear guiding you to select a high-risk area

### Step 2: Select Start Point
1. Click on any **red marker** (high-risk area) on the map
2. The system will automatically select the nearest data point
3. Instructions will update to guide you to select an end point

### Step 3: Select End Point
1. Click on any **green marker** (low-risk area) on the map
2. The route will be automatically calculated and displayed
3. Path information panel will appear with details

### Step 4: View Path Information
- **Route Information**: Distance and estimated travel time
- **Risk Assessment**: Risk levels of both points
- **Visual Route**: Blue line showing the path on the map

### Step 5: Clear Path (Optional)
1. Click the **Clear Icon** button to remove the current path
2. You can start over with a new route selection

## Technical Implementation

### Dependencies
- `leaflet-routing-machine`: For route calculation and visualization
- `react-leaflet`: For map integration
- `@mui/material`: For UI components

### Key Components
- **PathFinder**: Main component handling path creation logic
- **Route Calculation**: Uses Leaflet Routing Machine for path finding
- **Distance Calculation**: Haversine formula for accurate distance measurement
- **State Management**: React hooks for managing path state

### Features Implemented
1. ✅ Point selection (high-risk to low-risk)
2. ✅ Route line drawing
3. ✅ Distance calculation
4. ✅ Travel time estimation
5. ✅ Clear path functionality
6. ✅ Interactive instructions
7. ✅ Path information display
8. ✅ Visual feedback and animations

## Usage Scenarios

### Emergency Evacuation Planning
- Identify safe routes from high-risk flood areas
- Plan evacuation paths to low-risk zones
- Estimate travel time for emergency response

### Risk Assessment
- Compare risk levels between different areas
- Understand geographical relationships
- Make informed decisions about location safety

### Educational Use
- Learn about flood risk distribution
- Understand evacuation planning
- Visualize risk patterns across regions

## Browser Compatibility
- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+

## Performance Notes
- Route calculation is optimized for performance
- Path information is cached to avoid recalculation
- Smooth animations enhance user experience
- Responsive design works on all screen sizes

## Future Enhancements
- Multiple waypoint support
- Alternative route suggestions
- Real-time traffic integration
- Weather condition considerations
- Accessibility improvements

## Troubleshooting

### Common Issues
1. **Route not appearing**: Ensure both start and end points are selected
2. **Inaccurate distance**: Check if points are properly selected
3. **Performance issues**: Clear browser cache and reload

### Support
For technical issues or feature requests, please refer to the main project documentation or contact the development team.

