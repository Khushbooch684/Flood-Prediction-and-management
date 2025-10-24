import unittest
import sys
import os

# Add the current directory to the path so we can import our modules
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from routes_routes import Graph, haversine_distance

class TestRoutes(unittest.TestCase):
    def setUp(self):
        """Set up test fixtures"""
        self.graph = Graph()
        
        # Add test nodes
        self.graph.add_node('A', 28.6139, 77.2090)  # Delhi
        self.graph.add_node('B', 28.5355, 77.3910)  # Gurgaon
        self.graph.add_node('C', 28.4595, 77.0266)  # Noida
        self.graph.add_node('D', 28.7041, 77.1025)  # North Delhi
        
        # Add test edges
        self.graph.add_edge('A', 'B', 1000)  # 1km
        self.graph.add_edge('A', 'C', 1500)  # 1.5km
        self.graph.add_edge('B', 'D', 2000)  # 2km
        self.graph.add_edge('C', 'D', 1800)  # 1.8km
        self.graph.add_edge('A', 'D', 2500)  # 2.5km (direct but longer)
    
    def test_graph_creation(self):
        """Test graph node and edge creation"""
        self.assertEqual(len(self.graph.nodes), 4)
        self.assertEqual(len(self.graph.edges), 4)
        self.assertIn('A', self.graph.nodes)
        self.assertIn('B', self.graph.nodes)
        self.assertIn('C', self.graph.nodes)
        self.assertIn('D', self.graph.nodes)
    
    def test_dijkstra_shortest_path(self):
        """Test Dijkstra's algorithm finds shortest path"""
        path, distance = self.graph.dijkstra('A', 'D')
        
        # Should find path A -> B -> D (1000 + 2000 = 3000m)
        # Not A -> D (2500m) because A -> B -> D is shorter
        self.assertEqual(path, ['A', 'B', 'D'])
        self.assertEqual(distance, 3000)
    
    def test_dijkstra_no_path(self):
        """Test Dijkstra when no path exists"""
        # Create isolated node
        self.graph.add_node('E', 30.0, 80.0)
        
        path, distance = self.graph.dijkstra('A', 'E')
        self.assertEqual(path, [])
        self.assertEqual(distance, float('inf'))
    
    def test_dijkstra_same_node(self):
        """Test Dijkstra from node to itself"""
        path, distance = self.graph.dijkstra('A', 'A')
        self.assertEqual(path, ['A'])
        self.assertEqual(distance, 0)
    
    def test_haversine_distance(self):
        """Test Haversine distance calculation"""
        # Distance between Delhi and Mumbai (approximately 1400km)
        delhi_lat, delhi_lng = 28.6139, 77.2090
        mumbai_lat, mumbai_lng = 19.0760, 72.8777
        
        distance = haversine_distance(delhi_lat, delhi_lng, mumbai_lat, mumbai_lng)
        
        # Should be approximately 1400km (with some tolerance)
        self.assertAlmostEqual(distance, 1400000, delta=50000)  # ±50km tolerance
    
    def test_haversine_same_point(self):
        """Test Haversine distance for same point"""
        distance = haversine_distance(28.6139, 77.2090, 28.6139, 77.2090)
        self.assertEqual(distance, 0)
    
    def test_haversine_short_distance(self):
        """Test Haversine for short distances"""
        # Distance between two close points (should be small)
        distance = haversine_distance(28.6139, 77.2090, 28.6140, 77.2091)
        self.assertLess(distance, 100)  # Less than 100m

class TestRouteComputation(unittest.TestCase):
    def test_route_computation_logic(self):
        """Test the logic for route computation"""
        # Mock zones data
        zones = [
            {
                '_id': 'zone1',
                'name': 'High Risk Zone',
                'geometry': {
                    'type': 'Point',
                    'coordinates': [77.2090, 28.6139]
                },
                'risk_level': 'High',
                'evacuated': False
            },
            {
                '_id': 'zone2',
                'name': 'Safe Zone',
                'geometry': {
                    'type': 'Point',
                    'coordinates': [77.2091, 28.6140]
                },
                'risk_level': 'Low',
                'evacuated': False
            }
        ]
        
        # Test zone filtering
        high_risk_zones = [z for z in zones if z['risk_level'] == 'High' and not z['evacuated']]
        safe_zones = [z for z in zones if z['risk_level'] == 'Low' and not z['evacuated']]
        
        self.assertEqual(len(high_risk_zones), 1)
        self.assertEqual(len(safe_zones), 1)
        self.assertEqual(high_risk_zones[0]['_id'], 'zone1')
        self.assertEqual(safe_zones[0]['_id'], 'zone2')

if __name__ == '__main__':
    unittest.main()

