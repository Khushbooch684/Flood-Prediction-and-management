from flask import Blueprint, request, jsonify
from models import Zone
from auth_middleware import require_admin
import math
import heapq
from typing import List, Dict, Tuple, Optional

routes_bp = Blueprint('routes', __name__)

class Graph:
    """Graph class for Dijkstra's algorithm"""
    
    def __init__(self):
        self.nodes = {}  # node_id -> (lat, lng)
        self.edges = {}  # node_id -> [(neighbor_id, distance), ...]
    
    def add_node(self, node_id: str, lat: float, lng: float):
        """Add a node to the graph"""
        self.nodes[node_id] = (lat, lng)
        if node_id not in self.edges:
            self.edges[node_id] = []
    
    def add_edge(self, from_id: str, to_id: str, distance: float):
        """Add an edge between two nodes"""
        if from_id not in self.edges:
            self.edges[from_id] = []
        self.edges[from_id].append((to_id, distance))
    
    def dijkstra(self, start_id: str, end_id: str) -> Tuple[List[str], float]:
        """Find shortest path using Dijkstra's algorithm"""
        if start_id not in self.nodes or end_id not in self.nodes:
            return [], float('inf')
        
        # Initialize distances and previous nodes
        distances = {node_id: float('inf') for node_id in self.nodes}
        previous = {node_id: None for node_id in self.nodes}
        distances[start_id] = 0
        
        # Priority queue: (distance, node_id)
        pq = [(0, start_id)]
        visited = set()
        
        while pq:
            current_dist, current_id = heapq.heappop(pq)
            
            if current_id in visited:
                continue
            
            visited.add(current_id)
            
            # If we reached the end node, we can stop
            if current_id == end_id:
                break
            
            # Check all neighbors
            for neighbor_id, edge_distance in self.edges.get(current_id, []):
                if neighbor_id in visited:
                    continue
                
                new_distance = current_dist + edge_distance
                
                if new_distance < distances[neighbor_id]:
                    distances[neighbor_id] = new_distance
                    previous[neighbor_id] = current_id
                    heapq.heappush(pq, (new_distance, neighbor_id))
        
        # Reconstruct path
        if distances[end_id] == float('inf'):
            return [], float('inf')
        
        path = []
        current = end_id
        while current is not None:
            path.append(current)
            current = previous[current]
        path.reverse()
        
        return path, distances[end_id]

def haversine_distance(lat1: float, lng1: float, lat2: float, lng2: float) -> float:
    """Calculate distance between two points using Haversine formula"""
    R = 6371000  # Earth's radius in meters
    
    lat1_rad = math.radians(lat1)
    lat2_rad = math.radians(lat2)
    delta_lat = math.radians(lat2 - lat1)
    delta_lng = math.radians(lng2 - lng1)
    
    a = (math.sin(delta_lat / 2) ** 2 + 
         math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(delta_lng / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    
    return R * c

def get_zone_centroid(geometry: Dict) -> Tuple[float, float]:
    """Get centroid of a zone geometry"""
    if geometry['type'] == 'Point':
        return geometry['coordinates'][1], geometry['coordinates'][0]  # lat, lng
    elif geometry['type'] == 'Polygon':
        coords = geometry['coordinates'][0]  # First ring
        lngs = [coord[0] for coord in coords]
        lats = [coord[1] for coord in coords]
        return sum(lats) / len(lats), sum(lngs) / len(lngs)
    else:
        # For other types, use first coordinate
        coords = geometry['coordinates'][0] if isinstance(geometry['coordinates'][0], list) else geometry['coordinates']
        return coords[1], coords[0]  # lat, lng

def build_zone_graph(zones: List[Dict]) -> Graph:
    """Build a graph from zones using k-nearest neighbors"""
    graph = Graph()
    
    # Add all zone centroids as nodes
    zone_centroids = {}
    for zone in zones:
        zone_id = zone['_id']
        lat, lng = get_zone_centroid(zone['geometry'])
        zone_centroids[zone_id] = (lat, lng)
        graph.add_node(zone_id, lat, lng)
    
    # Connect each zone to its k nearest neighbors
    k = min(5, len(zones) - 1)  # Connect to up to 5 nearest neighbors
    
    for zone_id, (lat, lng) in zone_centroids.items():
        # Calculate distances to all other zones
        distances = []
        for other_id, (other_lat, other_lng) in zone_centroids.items():
            if other_id != zone_id:
                distance = haversine_distance(lat, lng, other_lat, other_lng)
                distances.append((other_id, distance))
        
        # Sort by distance and take k nearest
        distances.sort(key=lambda x: x[1])
        for neighbor_id, distance in distances[:k]:
            graph.add_edge(zone_id, neighbor_id, distance)
            graph.add_edge(neighbor_id, zone_id, distance)  # Bidirectional
    
    return graph

@routes_bp.route('/api/routes/compute', methods=['POST'])
@require_admin
def compute_routes():
    """Compute evacuation routes from high-risk zones to safe zones"""
    data = request.json
    
    if not data or 'sources' not in data or 'targets' not in data:
        return jsonify({'error': 'Sources and targets required'}), 400
    
    sources = data['sources']
    targets = data['targets']
    
    if not sources or not targets:
        return jsonify({'error': 'At least one source and one target required'}), 400
    
    # Get all zones
    all_zones = Zone.find_all()
    if not all_zones:
        return jsonify({'error': 'No zones found'}), 404
    
    # Build graph from zones
    graph = build_zone_graph(all_zones)
    
    routes = []
    total_distance = 0
    
    # For each source, find the nearest target
    for source in sources:
        source_id = source['zone_id']
        source_coords = source.get('coords', [])
        
        if not source_coords:
            # Get coordinates from zone data
            source_zone = next((z for z in all_zones if z['_id'] == source_id), None)
            if source_zone:
                lat, lng = get_zone_centroid(source_zone['geometry'])
                source_coords = [lng, lat]  # GeoJSON format
        
        if not source_coords:
            continue
        
        # Find nearest target
        min_distance = float('inf')
        best_target = None
        best_path = []
        
        for target in targets:
            target_id = target['zone_id']
            target_coords = target.get('coords', [])
            
            if not target_coords:
                # Get coordinates from zone data
                target_zone = next((z for z in all_zones if z['_id'] == target_id), None)
                if target_zone:
                    lat, lng = get_zone_centroid(target_zone['geometry'])
                    target_coords = [lng, lat]  # GeoJSON format
            
            if not target_coords:
                continue
            
            # Use Dijkstra to find shortest path
            path, distance = graph.dijkstra(source_id, target_id)
            
            if distance < min_distance:
                min_distance = distance
                best_target = target_id
                best_path = path
        
        if best_target and best_path:
            # Convert path to coordinates
            path_coords = []
            for node_id in best_path:
                if node_id in graph.nodes:
                    lat, lng = graph.nodes[node_id]
                    path_coords.append([lng, lat])  # GeoJSON format
            
            routes.append({
                'source_id': source_id,
                'target_id': best_target,
                'path': path_coords,
                'distance_m': round(min_distance)
            })
            total_distance += min_distance
    
    return jsonify({
        'routes': routes,
        'summary': {
            'total_routes': len(routes),
            'total_distance_m': round(total_distance),
            'average_distance_m': round(total_distance / len(routes)) if routes else 0
        }
    })

@routes_bp.route('/api/routes/zone/<zone_id>/nearest-safe', methods=['GET'])
@require_admin
def get_nearest_safe_zone(zone_id):
    """Get nearest safe zone for a specific zone"""
    # Get all zones
    all_zones = Zone.find_all()
    if not all_zones:
        return jsonify({'error': 'No zones found'}), 404
    
    # Find source zone
    source_zone = next((z for z in all_zones if z['_id'] == zone_id), None)
    if not source_zone:
        return jsonify({'error': 'Source zone not found'}), 404
    
    # Find safe zones (Low or Normal risk, not evacuated)
    safe_zones = [
        z for z in all_zones 
        if z['risk_level'] in ['Low', 'Normal'] and not z.get('evacuated', False)
    ]
    
    if not safe_zones:
        return jsonify({'error': 'No safe zones found'}), 404
    
    # Build graph
    graph = build_zone_graph(all_zones)
    
    # Find nearest safe zone
    min_distance = float('inf')
    best_target = None
    best_path = []
    
    for safe_zone in safe_zones:
        path, distance = graph.dijkstra(zone_id, safe_zone['_id'])
        if distance < min_distance:
            min_distance = distance
            best_target = safe_zone
            best_path = path
    
    if not best_target:
        return jsonify({'error': 'No route found to safe zone'}), 404
    
    # Convert path to coordinates
    path_coords = []
    for node_id in best_path:
        if node_id in graph.nodes:
            lat, lng = graph.nodes[node_id]
            path_coords.append([lng, lat])  # GeoJSON format
    
    return jsonify({
        'source_id': zone_id,
        'target_id': best_target['_id'],
        'target_zone': best_target,
        'path': path_coords,
        'distance_m': round(min_distance)
    })

