#!/usr/bin/env python3
"""
Setup script for admin features
This script initializes the database with default admin user and sample zones
"""

import os
import sys
from models import initialize_admin, initialize_sample_zones

def main():
    print("Setting up admin features...")
    
    # Set default environment variables if not set
    if not os.getenv('JWT_SECRET'):
        os.environ['JWT_SECRET'] = 'your-super-secret-jwt-key-change-this-in-production'
        print("Set JWT_SECRET to default value")
    
    if not os.getenv('MONGODB_URI'):
        os.environ['MONGODB_URI'] = 'mongodb://localhost:27017/floodguard'
        print("Set MONGODB_URI to default value")
    
    try:
        # Initialize admin user and sample zones
        print("Initializing admin user...")
        initialize_admin()
        print("✓ Admin user created")
        
        print("Initializing sample zones...")
        initialize_sample_zones()
        print("✓ Sample zones created")
        
        print("\n🎉 Setup complete!")
        print("\nDefault admin credentials:")
        print("Username: admin")
        print("Password: admin123")
        print("PIN: 1234")
        print("\nYou can now start the application with: python app.py")
        
    except Exception as e:
        print(f"❌ Setup failed: {e}")
        print("\nMake sure MongoDB is running and accessible")
        sys.exit(1)

if __name__ == '__main__':
    main()

