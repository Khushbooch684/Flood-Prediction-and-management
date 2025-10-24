from pymongo import MongoClient
from datetime import datetime
import bcrypt
import os
from dotenv import load_dotenv

load_dotenv()

# MongoDB connection
client = MongoClient(os.getenv('MONGODB_URI', 'mongodb://localhost:27017/'))
db = client.floodguard

class User:
    def __init__(self, username, password, role='customer', pin=None):
        self.username = username
        self.password = password
        self.role = role
        self.pin = pin
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    def hash_password(self):
        """Hash the password using bcrypt"""
        self.password = bcrypt.hashpw(self.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    def hash_pin(self):
        """Hash the PIN using bcrypt"""
        if self.pin:
            self.pin = bcrypt.hashpw(self.pin.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

    def verify_password(self, password):
        """Verify password against hash"""
        return bcrypt.checkpw(password.encode('utf-8'), self.password.encode('utf-8'))

    def verify_pin(self, pin):
        """Verify PIN against hash"""
        if not self.pin:
            return False
        return bcrypt.checkpw(pin.encode('utf-8'), self.pin.encode('utf-8'))

    def to_dict(self):
        """Convert to dictionary for JSON serialization"""
        return {
            'username': self.username,
            'role': self.role,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }

    @staticmethod
    def create_user(username, password, role='customer', pin=None):
        """Create a new user"""
        user = User(username, password, role, pin)
        user.hash_password()
        if pin:
            user.hash_pin()
        
        # Insert into database
        result = db.users.insert_one({
            'username': user.username,
            'password': user.password,
            'role': user.role,
            'pin': user.pin,
            'created_at': user.created_at,
            'updated_at': user.updated_at
        })
        
        return str(result.inserted_id)

    @staticmethod
    def find_by_username(username):
        """Find user by username"""
        user_data = db.users.find_one({'username': username})
        if user_data:
            user = User(user_data['username'], user_data['password'], user_data['role'], user_data.get('pin'))
            user.created_at = user_data['created_at']
            user.updated_at = user_data['updated_at']
            return user
        return None

    @staticmethod
    def find_by_id(user_id):
        """Find user by ID"""
        from bson import ObjectId
        user_data = db.users.find_one({'_id': ObjectId(user_id)})
        if user_data:
            user = User(user_data['username'], user_data['password'], user_data['role'], user_data.get('pin'))
            user.created_at = user_data['created_at']
            user.updated_at = user_data['updated_at']
            return user
        return None

class Zone:
    def __init__(self, name, geometry, risk_level=None, evacuated=False, metadata=None):
        self.name = name
        self.geometry = geometry  # GeoJSON format
        self.risk_level = risk_level
        self.evacuated = evacuated
        self.metadata = metadata or {}
        self.created_at = datetime.utcnow()
        self.updated_at = datetime.utcnow()

    def to_dict(self):
        """Convert to dictionary for JSON serialization"""
        return {
            'name': self.name,
            'geometry': self.geometry,
            'risk_level': self.risk_level,
            'evacuated': self.evacuated,
            'metadata': self.metadata,
            'created_at': self.created_at,
            'updated_at': self.updated_at
        }

    @staticmethod
    def create_zone(name, geometry, risk_level=None, evacuated=False, metadata=None):
        """Create a new zone"""
        zone = Zone(name, geometry, risk_level, evacuated, metadata)
        
        result = db.zones.insert_one({
            'name': zone.name,
            'geometry': zone.geometry,
            'risk_level': zone.risk_level,
            'evacuated': zone.evacuated,
            'metadata': zone.metadata,
            'created_at': zone.created_at,
            'updated_at': zone.updated_at
        })
        
        return str(result.inserted_id)

    @staticmethod
    def find_all():
        """Get all zones"""
        zones = []
        for zone_data in db.zones.find():
            zone = Zone(
                zone_data['name'],
                zone_data['geometry'],
                zone_data.get('risk_level'),
                zone_data.get('evacuated', False),
                zone_data.get('metadata', {})
            )
            zone.created_at = zone_data['created_at']
            zone.updated_at = zone_data['updated_at']
            zones.append({
                '_id': str(zone_data['_id']),
                **zone.to_dict()
            })
        return zones

    @staticmethod
    def find_by_id(zone_id):
        """Find zone by ID"""
        from bson import ObjectId
        zone_data = db.zones.find_one({'_id': ObjectId(zone_id)})
        if zone_data:
            zone = Zone(
                zone_data['name'],
                zone_data['geometry'],
                zone_data.get('risk_level'),
                zone_data.get('evacuated', False),
                zone_data.get('metadata', {})
            )
            zone.created_at = zone_data['created_at']
            zone.updated_at = zone_data['updated_at']
            return {
                '_id': str(zone_data['_id']),
                **zone.to_dict()
            }
        return None

    @staticmethod
    def update_zone(zone_id, updates):
        """Update zone"""
        from bson import ObjectId
        updates['updated_at'] = datetime.utcnow()
        result = db.zones.update_one(
            {'_id': ObjectId(zone_id)},
            {'$set': updates}
        )
        return result.modified_count > 0

    @staticmethod
    def delete_zone(zone_id):
        """Delete zone"""
        from bson import ObjectId
        result = db.zones.delete_one({'_id': ObjectId(zone_id)})
        return result.deleted_count > 0

    @staticmethod
    def mark_evacuated(zone_id, admin_id, notes=None):
        """Mark zone as evacuated"""
        from bson import ObjectId
        updates = {
            'evacuated': True,
            'updated_at': datetime.utcnow()
        }
        result = db.zones.update_one(
            {'_id': ObjectId(zone_id)},
            {'$set': updates}
        )
        
        if result.modified_count > 0:
            # Create evacuation record
            evacuation = {
                'zone_id': zone_id,
                'admin_id': admin_id,
                'notes': notes,
                'evacuated_at': datetime.utcnow(),
                'created_at': datetime.utcnow()
            }
            db.evacuations.insert_one(evacuation)
            return True
        return False

class Evacuation:
    def __init__(self, zone_id, admin_id, notes=None, route_id=None):
        self.zone_id = zone_id
        self.admin_id = admin_id
        self.notes = notes
        self.route_id = route_id
        self.evacuated_at = datetime.utcnow()
        self.created_at = datetime.utcnow()

    def to_dict(self):
        """Convert to dictionary for JSON serialization"""
        return {
            'zone_id': self.zone_id,
            'admin_id': self.admin_id,
            'notes': self.notes,
            'route_id': self.route_id,
            'evacuated_at': self.evacuated_at,
            'created_at': self.created_at
        }

    @staticmethod
    def create_evacuation(zone_id, admin_id, notes=None, route_id=None):
        """Create evacuation record"""
        evacuation = Evacuation(zone_id, admin_id, notes, route_id)
        
        result = db.evacuations.insert_one({
            'zone_id': evacuation.zone_id,
            'admin_id': evacuation.admin_id,
            'notes': evacuation.notes,
            'route_id': evacuation.route_id,
            'evacuated_at': evacuation.evacuated_at,
            'created_at': evacuation.created_at
        })
        
        return str(result.inserted_id)

    @staticmethod
    def find_all():
        """Get all evacuations"""
        evacuations = []
        for evac_data in db.evacuations.find().sort('created_at', -1):
            evacuations.append({
                '_id': str(evac_data['_id']),
                'zone_id': evac_data['zone_id'],
                'admin_id': evac_data['admin_id'],
                'notes': evac_data.get('notes'),
                'route_id': evac_data.get('route_id'),
                'evacuated_at': evac_data['evacuated_at'],
                'created_at': evac_data['created_at']
            })
        return evacuations

    @staticmethod
    def find_by_zone(zone_id):
        """Get evacuations for a specific zone"""
        evacuations = []
        for evac_data in db.evacuations.find({'zone_id': zone_id}).sort('created_at', -1):
            evacuations.append({
                '_id': str(evac_data['_id']),
                'zone_id': evac_data['zone_id'],
                'admin_id': evac_data['admin_id'],
                'notes': evac_data.get('notes'),
                'route_id': evac_data.get('route_id'),
                'evacuated_at': evac_data['evacuated_at'],
                'created_at': evac_data['created_at']
            })
        return evacuations

# Initialize default admin user if it doesn't exist
def initialize_admin():
    """Initialize default admin user"""
    admin_user = User.find_by_username('admin')
    if not admin_user:
        User.create_user('admin', 'admin123', 'admin', '1234')
        print("Default admin user created: username=admin, password=admin123, pin=1234")

# Initialize some sample zones if they don't exist
def initialize_sample_zones():
    """Initialize sample zones for testing"""
    if db.zones.count_documents({}) == 0:
        sample_zones = [
            {
                'name': 'High Risk Zone 1',
                'geometry': {
                    'type': 'Polygon',
                    'coordinates': [[[77.2, 28.6], [77.3, 28.6], [77.3, 28.7], [77.2, 28.7], [77.2, 28.6]]]
                },
                'risk_level': 'High',
                'evacuated': False,
                'metadata': {'population': 1000, 'elevation': 150}
            },
            {
                'name': 'Moderate Risk Zone 1',
                'geometry': {
                    'type': 'Polygon',
                    'coordinates': [[[77.4, 28.6], [77.5, 28.6], [77.5, 28.7], [77.4, 28.7], [77.4, 28.6]]]
                },
                'risk_level': 'Moderate',
                'evacuated': False,
                'metadata': {'population': 500, 'elevation': 200}
            },
            {
                'name': 'Low Risk Zone 1',
                'geometry': {
                    'type': 'Polygon',
                    'coordinates': [[[77.6, 28.6], [77.7, 28.6], [77.7, 28.7], [77.6, 28.7], [77.6, 28.6]]]
                },
                'risk_level': 'Low',
                'evacuated': False,
                'metadata': {'population': 200, 'elevation': 300}
            }
        ]
        
        for zone_data in sample_zones:
            zone_data['created_at'] = datetime.utcnow()
            zone_data['updated_at'] = datetime.utcnow()
            db.zones.insert_one(zone_data)
        
        print("Sample zones initialized")

# Initialize database
initialize_admin()
initialize_sample_zones()

