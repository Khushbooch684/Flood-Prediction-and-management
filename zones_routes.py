from flask import Blueprint, request, jsonify
from models import Zone, Evacuation
from auth_middleware import require_admin, require_auth
from bson import ObjectId

zones_bp = Blueprint('zones', __name__)

@zones_bp.route('/api/zones', methods=['GET'])
@require_auth
def get_zones():
    """Get all zones with risk levels"""
    zones = Zone.find_all()
    return jsonify(zones)

@zones_bp.route('/api/zones', methods=['POST'])
@require_admin
def create_zone():
    """Create a new zone (admin only)"""
    data = request.json
    
    if not data or 'name' not in data or 'geometry' not in data:
        return jsonify({'error': 'Name and geometry required'}), 400
    
    zone_id = Zone.create_zone(
        name=data['name'],
        geometry=data['geometry'],
        risk_level=data.get('risk_level'),
        evacuated=data.get('evacuated', False),
        metadata=data.get('metadata', {})
    )
    
    return jsonify({
        'message': 'Zone created successfully',
        'zone_id': zone_id
    }), 201

@zones_bp.route('/api/zones/<zone_id>', methods=['GET'])
@require_auth
def get_zone(zone_id):
    """Get a specific zone"""
    zone = Zone.find_by_id(zone_id)
    if not zone:
        return jsonify({'error': 'Zone not found'}), 404
    
    return jsonify(zone)

@zones_bp.route('/api/zones/<zone_id>', methods=['PUT'])
@require_admin
def update_zone(zone_id):
    """Update a zone (admin only)"""
    data = request.json
    
    if not data:
        return jsonify({'error': 'Update data required'}), 400
    
    # Remove fields that shouldn't be updated directly
    data.pop('_id', None)
    data.pop('created_at', None)
    
    success = Zone.update_zone(zone_id, data)
    if not success:
        return jsonify({'error': 'Zone not found or update failed'}), 404
    
    return jsonify({'message': 'Zone updated successfully'})

@zones_bp.route('/api/zones/<zone_id>', methods=['DELETE'])
@require_admin
def delete_zone(zone_id):
    """Delete a zone (admin only)"""
    success = Zone.delete_zone(zone_id)
    if not success:
        return jsonify({'error': 'Zone not found'}), 404
    
    return jsonify({'message': 'Zone deleted successfully'})

@zones_bp.route('/api/zones/<zone_id>/evacuate', methods=['POST'])
@require_admin
def mark_zone_evacuated(zone_id):
    """Mark a zone as evacuated (admin only)"""
    data = request.json or {}
    
    success = Zone.mark_evacuated(
        zone_id=zone_id,
        admin_id=request.user_id,
        notes=data.get('notes')
    )
    
    if not success:
        return jsonify({'error': 'Zone not found or already evacuated'}), 404
    
    return jsonify({'message': 'Zone marked as evacuated successfully'})

@zones_bp.route('/api/evacuations', methods=['GET'])
@require_auth
def get_evacuations():
    """Get evacuation history"""
    evacuations = Evacuation.find_all()
    return jsonify(evacuations)

@zones_bp.route('/api/evacuations', methods=['POST'])
@require_admin
def create_evacuation():
    """Create evacuation record (admin only)"""
    data = request.json
    
    if not data or 'zone_id' not in data:
        return jsonify({'error': 'Zone ID required'}), 400
    
    evacuation_id = Evacuation.create_evacuation(
        zone_id=data['zone_id'],
        admin_id=request.user_id,
        notes=data.get('notes'),
        route_id=data.get('route_id')
    )
    
    return jsonify({
        'message': 'Evacuation record created successfully',
        'evacuation_id': evacuation_id
    }), 201

@zones_bp.route('/api/evacuations/zone/<zone_id>', methods=['GET'])
@require_auth
def get_zone_evacuations(zone_id):
    """Get evacuations for a specific zone"""
    evacuations = Evacuation.find_by_zone(zone_id)
    return jsonify(evacuations)

