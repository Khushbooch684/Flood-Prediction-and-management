import unittest
import sys
import os
import json

# Add the current directory to the path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app import app
from models import User

class TestAuthIntegration(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures"""
        self.app = app.test_client()
        self.app.testing = True
    
    def test_admin_login_flow(self):
        """Test complete admin login flow with PIN"""
        # Step 1: Login with username and password
        response = self.app.post('/api/auth/login', 
            data=json.dumps({
                'username': 'admin',
                'password': 'admin123'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertTrue(data['need_pin'])
        self.assertIn('temp_token', data)
        
        # Step 2: Verify PIN
        response = self.app.post('/api/auth/verify-pin',
            data=json.dumps({
                'temp_token': data['temp_token'],
                'pin': '1234'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 200)
        data = json.loads(response.data)
        self.assertIn('access_token', data)
        self.assertEqual(data['role'], 'admin')
    
    def test_invalid_credentials(self):
        """Test login with invalid credentials"""
        response = self.app.post('/api/auth/login',
            data=json.dumps({
                'username': 'admin',
                'password': 'wrongpassword'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 401)
    
    def test_invalid_pin(self):
        """Test PIN verification with invalid PIN"""
        # First get temp token
        response = self.app.post('/api/auth/login',
            data=json.dumps({
                'username': 'admin',
                'password': 'admin123'
            }),
            content_type='application/json'
        )
        
        data = json.loads(response.data)
        temp_token = data['temp_token']
        
        # Try with wrong PIN
        response = self.app.post('/api/auth/verify-pin',
            data=json.dumps({
                'temp_token': temp_token,
                'pin': '9999'
            }),
            content_type='application/json'
        )
        
        self.assertEqual(response.status_code, 401)

if __name__ == '__main__':
    unittest.main()

