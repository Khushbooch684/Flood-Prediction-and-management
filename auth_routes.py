from flask import Blueprint, request, jsonify
from models import User
from auth_middleware import generate_token, generate_temp_token, verify_temp_token
import uuid

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/api/auth/login', methods=['POST'])
def login():
    """Login endpoint with two-step authentication for admins"""
    data = request.json
    
    if not data or 'username' not in data or 'password' not in data:
        return jsonify({'error': 'Username and password required'}), 400
    
    username = data['username']
    password = data['password']
    
    # Find user
    user = User.find_by_username(username)
    if not user or not user.verify_password(password):
        return jsonify({'error': 'Invalid credentials'}), 401
    
    # If user is admin, require PIN verification
    if user.role == 'admin':
        temp_token = generate_temp_token(user.username)
        return jsonify({
            'need_pin': True,
            'temp_token': temp_token,
            'message': 'PIN required for admin access'
        })
    
    # For regular users, return token immediately
    token = generate_token(user.username, user.role)
    return jsonify({
        'access_token': token,
        'role': user.role,
        'expires_in': 3600
    })

@auth_bp.route('/api/auth/verify-pin', methods=['POST'])
def verify_pin():
    """Verify PIN for admin users"""
    data = request.json
    
    if not data or 'temp_token' not in data or 'pin' not in data:
        return jsonify({'error': 'Temp token and PIN required'}), 400
    
    temp_token = data['temp_token']
    pin = data['pin']
    
    # Verify temp token
    payload = verify_temp_token(temp_token)
    if not payload:
        return jsonify({'error': 'Invalid or expired temp token'}), 401
    
    # Find user
    user = User.find_by_username(payload['user_id'])
    if not user:
        return jsonify({'error': 'User not found'}), 404
    
    # Verify PIN
    if not user.verify_pin(pin):
        return jsonify({'error': 'Invalid PIN'}), 401
    
    # Generate final token
    token = generate_token(user.username, user.role)
    return jsonify({
        'access_token': token,
        'role': user.role,
        'expires_in': 3600
    })

@auth_bp.route('/api/auth/logout', methods=['POST'])
def logout():
    """Logout endpoint (client-side token removal)"""
    return jsonify({'message': 'Logged out successfully'})

@auth_bp.route('/api/auth/me', methods=['GET'])
def get_current_user():
    """Get current user info"""
    from auth_middleware import require_auth
    
    @require_auth
    def _get_user():
        user = User.find_by_username(request.user_id)
        if not user:
            return jsonify({'error': 'User not found'}), 404
        
        return jsonify({
            'username': user.username,
            'role': user.role,
            'created_at': user.created_at
        })
    
    return _get_user()

