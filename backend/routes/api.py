from flask import Blueprint, request, jsonify
from models.cnn_architect import CNNArchitect
from models.gemini_client import GeminiClient
from utils.validators import validate_cnn_inputs, validate_architecture_data
import traceback
import os

api_bp = Blueprint('api', __name__)

# Initialize services
cnn_architect = CNNArchitect()
try:
    gemini_client = GeminiClient()
    gemini_available = gemini_client.validate_api_key()
except Exception as e:
    gemini_client = None
    gemini_available = False
    print(f"Warning: Gemini API not available - {str(e)}")

@api_bp.route('/generate-architecture', methods=['POST'])
def generate_architecture():
    """
    Generate CNN architecture based on input parameters
    """
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        # Validate input data
        validation_result = validate_cnn_inputs(data)
        if not validation_result['valid']:
            return jsonify({
                'error': 'Invalid input parameters',
                'details': validation_result['errors']
            }), 400
        
        # Extract parameters
        num_images = int(data['num_images'])
        image_width = int(data['image_width'])
        image_height = int(data['image_height'])
        image_channels = int(data['image_channels'])
        num_classes = int(data['num_classes'])
        
        # Generate architecture
        architecture = cnn_architect.generate_architecture(
            num_images=num_images,
            image_width=image_width,
            image_height=image_height,
            image_channels=image_channels,
            num_classes=num_classes
        )
        
        # Generate visualization data using Gemini if available
        visualization_data = None
        if gemini_available and gemini_client:
            viz_result = gemini_client.generate_architecture_visualization(architecture)
            if viz_result['success']:
                visualization_data = viz_result['visualization_data']
        
        return jsonify({
            'success': True,
            'architecture': architecture,
            'visualization_data': visualization_data,
            'gemini_available': gemini_available
        }), 200
        
    except Exception as e:
        print(f"Error generating architecture: {str(e)}")
        print(traceback.format_exc())
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@api_bp.route('/generate-visualization', methods=['POST'])
def generate_visualization():
    """
    Generate architecture visualization data using Gemini API
    """
    try:
        if not gemini_available:
            return jsonify({
                'error': 'Gemini API not available',
                'message': 'Please check your GEMINI_API_KEY environment variable'
            }), 503
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        if 'architecture' not in data:
            return jsonify({'error': 'Architecture data is required'}), 400
        
        architecture = data['architecture']
        
        # Validate architecture data
        validation_result = validate_architecture_data(architecture)
        if not validation_result['valid']:
            return jsonify({
                'error': 'Invalid architecture data',
                'details': validation_result['errors']
            }), 400
        
        # Generate visualization data using Gemini
        result = gemini_client.generate_architecture_visualization(architecture)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({
                'error': 'Visualization generation failed',
                'message': result.get('message', 'Unknown error occurred'),
                'details': result.get('error')
            }), 500
        
    except Exception as e:
        print(f"Error generating visualization: {str(e)}")
        print(traceback.format_exc())
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@api_bp.route('/generate-code', methods=['POST'])
def generate_code():
    """
    Generate PyTorch code using Gemini API
    """
    try:
        if not gemini_available:
            return jsonify({
                'error': 'Gemini API not available',
                'message': 'Please check your GEMINI_API_KEY environment variable'
            }), 503
        
        data = request.get_json()
        
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400
        
        if 'architecture' not in data:
            return jsonify({'error': 'Architecture data is required'}), 400
        
        architecture = data['architecture']
        
        # Validate architecture data
        validation_result = validate_architecture_data(architecture)
        if not validation_result['valid']:
            return jsonify({
                'error': 'Invalid architecture data',
                'details': validation_result['errors']
            }), 400
        
        # Generate PyTorch code using Gemini
        result = gemini_client.generate_pytorch_code(architecture)
        
        if result['success']:
            return jsonify(result), 200
        else:
            return jsonify({
                'error': 'Code generation failed',
                'message': result.get('message', 'Unknown error occurred'),
                'details': result.get('error')
            }), 500
        
    except Exception as e:
        print(f"Error generating code: {str(e)}")
        print(traceback.format_exc())
        return jsonify({
            'error': 'Internal server error',
            'message': str(e)
        }), 500

@api_bp.route('/validate-gemini', methods=['GET'])
def validate_gemini():
    """
    Check if Gemini API is available and working
    """
    try:
        if not gemini_client:
            return jsonify({
                'available': False,
                'error': 'Gemini client not initialized',
                'message': 'Please check your GEMINI_API_KEY environment variable'
            }), 200
        
        is_valid = gemini_client.validate_api_key()
        
        return jsonify({
            'available': is_valid,
            'message': 'Gemini API is working' if is_valid else 'Gemini API validation failed'
        }), 200
        
    except Exception as e:
        return jsonify({
            'available': False,
            'error': str(e),
            'message': 'Error validating Gemini API'
        }), 200

@api_bp.route('/architecture-examples', methods=['GET'])
def get_architecture_examples():
    """
    Get example architectures for different use cases
    """
    examples = [
        {
            "name": "CIFAR-10 Classification",
            "description": "Standard image classification for small images",
            "parameters": {
                "num_images": 50000,
                "image_width": 32,
                "image_height": 32,
                "image_channels": 3,
                "num_classes": 10
            }
        },
        {
            "name": "MNIST Digit Recognition",
            "description": "Handwritten digit classification",
            "parameters": {
                "num_images": 60000,
                "image_width": 28,
                "image_height": 28,
                "image_channels": 1,
                "num_classes": 10
            }
        },
        {
            "name": "ImageNet Classification",
            "description": "Large-scale image classification",
            "parameters": {
                "num_images": 1000000,
                "image_width": 224,
                "image_height": 224,
                "image_channels": 3,
                "num_classes": 1000
            }
        },
        {
            "name": "Custom Dataset (Small)",
            "description": "Small custom dataset with few classes",
            "parameters": {
                "num_images": 1000,
                "image_width": 64,
                "image_height": 64,
                "image_channels": 3,
                "num_classes": 5
            }
        }
    ]
    
    return jsonify({
        'success': True,
        'examples': examples
    }), 200

@api_bp.route('/system-info', methods=['GET'])
def get_system_info():
    """
    Get system information and service status
    """
    try:
        return jsonify({
            'success': True,
            'info': {
                'backend_version': '1.0.0',
                'gemini_available': gemini_available,
                'environment': os.getenv('FLASK_ENV', 'production'),
                'features': {
                    'architecture_generation': True,
                    'code_generation': gemini_available,
                    'examples': True,
                    'validation': True
                }
            }
        }), 200
        
    except Exception as e:
        return jsonify({
            'error': 'Failed to get system info',
            'message': str(e)
        }), 500

@api_bp.errorhandler(404)
def not_found(error):
    return jsonify({'error': 'Endpoint not found'}), 404

@api_bp.errorhandler(405)
def method_not_allowed(error):
    return jsonify({'error': 'Method not allowed'}), 405

@api_bp.errorhandler(500)
def internal_error(error):
    return jsonify({'error': 'Internal server error'}), 500