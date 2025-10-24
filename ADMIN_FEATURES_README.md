# Admin Login & Dashboard Features

This document describes the admin login page and admin-only dashboard map features that have been implemented.

## Features Implemented

### 1. JWT Authentication with Two Roles
- **Admin Role**: Requires username + password + 4-6 digit PIN (two-step authentication)
- **Customer Role**: Standard username + password (unchanged from existing system)

### 2. Admin Login Page (`/admin/login`)
- Clean, modern login interface with neuromorphic design
- Two-step authentication flow for admins
- PIN verification modal after initial login
- Automatic redirect to dashboard on successful login

### 3. Admin Dashboard (`/admin/dashboard`)
- **Leaflet Map Integration**: Interactive map showing flood risk zones
- **Zone Visualization**: Zones colored by ML risk level (High=red, Moderate=orange, Low/Normal=green)
- **Evacuation Route Generation**: "Generate Evacuation Routes" button that:
  - Finds all High-risk zones
  - Computes shortest paths to nearest Low/Normal-risk zones using Dijkstra's algorithm
  - Renders polyline routes on the map
- **Manual Evacuation Marking**: "Mark Manually Evacuated" button for each zone
- **Evacuation History Panel**: Shows evacuation records with timestamps, admin user, and notes

### 4. Backend API Endpoints

#### Authentication Endpoints
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/verify-pin` - Verify PIN for admin users
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user info

#### Zones Management
- `GET /api/zones` - List all zones with risk levels
- `POST /api/zones` - Create new zone (admin only)
- `PUT /api/zones/:id` - Update zone (admin only)
- `DELETE /api/zones/:id` - Delete zone (admin only)
- `POST /api/zones/:id/evacuate` - Mark zone as evacuated (admin only)

#### Route Computation
- `POST /api/routes/compute` - Compute evacuation routes using Dijkstra's algorithm
- `GET /api/routes/zone/:id/nearest-safe` - Get nearest safe zone for a specific zone

#### Evacuation History
- `GET /api/evacuations` - List all evacuation records
- `POST /api/evacuations` - Create evacuation record (admin only)
- `GET /api/evacuations/zone/:id` - Get evacuations for specific zone

### 5. Database Models
- **User Model**: Username, password (bcrypt), role, PIN (bcrypt), timestamps
- **Zone Model**: Name, geometry (GeoJSON), risk_level, evacuated status, metadata
- **Evacuation Model**: Zone ID, admin ID, notes, route ID, timestamps

### 6. Security Features
- JWT tokens with role-based access control
- Password and PIN hashing using bcrypt
- Admin-only endpoints protected by middleware
- Temporary tokens for PIN verification (5-minute expiry)

## Testing Instructions

### Prerequisites
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Set up MongoDB (local or cloud):
   ```bash
   # For local MongoDB
   mongod
   ```

3. Set environment variables:
   ```bash
   export JWT_SECRET="your-secret-key"
   export MONGODB_URI="mongodb://localhost:27017/floodguard"
   ```

### Running the Application

1. **Start the Flask backend**:
   ```bash
   python app.py
   ```
   The backend will run on `http://localhost:5003`

2. **Start the React frontend**:
   ```bash
   cd frontend
   npm install
   npm start
   ```
   The frontend will run on `http://localhost:3000`

### Testing the Admin Features

#### 1. Access Admin Login
- Navigate to `http://localhost:3000/admin/login`
- You should see the admin login page

#### 2. Test Admin Login Flow
- **Username**: `admin`
- **Password**: `admin123`
- **PIN**: `1234`

The system will:
1. Accept username/password
2. Show PIN input modal
3. Accept PIN and redirect to dashboard

#### 3. Test Admin Dashboard
- View the interactive map with colored zones
- Click "Generate Evacuation Routes" to see route computation
- Click on zones to see popups with evacuation options
- Use "Mark Manually Evacuated" to test evacuation marking
- View evacuation history in the right panel

### API Testing with curl

#### 1. Admin Login (Step 1)
```bash
curl -X POST http://localhost:5003/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

Expected response:
```json
{
  "need_pin": true,
  "temp_token": "eyJ...",
  "message": "PIN required for admin access"
}
```

#### 2. Admin Login (Step 2 - PIN Verification)
```bash
curl -X POST http://localhost:5003/api/auth/verify-pin \
  -H "Content-Type: application/json" \
  -d '{"temp_token": "eyJ...", "pin": "1234"}'
```

Expected response:
```json
{
  "access_token": "eyJ...",
  "role": "admin",
  "expires_in": 3600
}
```

#### 3. Get Zones (with authentication)
```bash
curl -X GET http://localhost:5003/api/zones \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

#### 4. Generate Evacuation Routes
```bash
curl -X POST http://localhost:5003/api/routes/compute \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -d '{
    "sources": [{"zone_id": "zone1", "coords": [77.2090, 28.6139]}],
    "targets": [{"zone_id": "zone2", "coords": [77.2091, 28.6140]}]
  }'
```

### Running Tests

#### Unit Tests for Dijkstra Algorithm
```bash
python test_routes.py
```

#### Integration Tests for Authentication
```bash
python test_auth.py
```

### Manual QA Checklist

- [ ] Admin can log in with username/password + PIN
- [ ] Visiting `/admin/dashboard` without JWT redirects to `/admin/login`
- [ ] Admin map shows zones colored by risk level
- [ ] "Generate Evacuation Routes" button draws routes for high-risk zones
- [ ] Individual zone "Generate route" draws route to nearest safe zone
- [ ] "Mark Manually Evacuated" marks zone as evacuated and creates history entry
- [ ] Evacuation history panel shows records with correct admin and zone references
- [ ] Backend routes return 401 if called without valid admin JWT
- [ ] PIN verification works correctly
- [ ] Routes are computed using Dijkstra's algorithm
- [ ] Map displays GeoJSON zones with proper styling

### Default Admin Credentials
- **Username**: `admin`
- **Password**: `admin123`
- **PIN**: `1234`

### Sample Zone Data
The system initializes with sample zones:
- High Risk Zone 1 (Delhi area)
- Moderate Risk Zone 1 (Gurgaon area)
- Low Risk Zone 1 (Noida area)

### Troubleshooting

1. **MongoDB Connection Issues**:
   - Ensure MongoDB is running
   - Check MONGODB_URI environment variable

2. **JWT Token Issues**:
   - Check JWT_SECRET environment variable
   - Ensure tokens are not expired

3. **Frontend Build Issues**:
   - Run `npm install` in the frontend directory
   - Check for missing dependencies

4. **Map Not Loading**:
   - Ensure Leaflet CSS is imported
   - Check browser console for errors

### Security Notes

- Change default admin credentials in production
- Use strong JWT secrets
- Enable HTTPS in production
- Implement rate limiting for login attempts
- Add input validation and sanitization

