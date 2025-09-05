from typing import Dict, Any, List, Union

def validate_cnn_inputs(data: Dict[str, Any]) -> Dict[str, Union[bool, List[str]]]:
    """
    Validate CNN input parameters
    """
    errors = []
    
    # Required fields
    required_fields = ['num_images', 'image_width', 'image_height', 'image_channels', 'num_classes']
    for field in required_fields:
        if field not in data:
            errors.append(f"Missing required field: {field}")
    
    if errors:
        return {"valid": False, "errors": errors}
    
    # Validate numeric values
    try:
        num_images = int(data['num_images'])
        image_width = int(data['image_width'])
        image_height = int(data['image_height'])
        image_channels = int(data['image_channels'])
        num_classes = int(data['num_classes'])
        
        # Range validations
        if num_images <= 0:
            errors.append("Number of images must be positive")
        if num_images > 1000000:
            errors.append("Number of images too large (max: 1,000,000)")
            
        if image_width <= 0 or image_width > 2048:
            errors.append("Image width must be between 1 and 2048")
        if image_height <= 0 or image_height > 2048:
            errors.append("Image height must be between 1 and 2048")
            
        if image_channels not in [1, 3, 4]:
            errors.append("Image channels must be 1 (grayscale), 3 (RGB), or 4 (RGBA)")
            
        if num_classes <= 1:
            errors.append("Number of classes must be greater than 1")
        if num_classes > 10000:
            errors.append("Number of classes too large (max: 10,000)")
            
    except ValueError as e:
        errors.append(f"Invalid numeric value: {str(e)}")
    
    return {"valid": len(errors) == 0, "errors": errors}

def validate_architecture_data(architecture: Dict[str, Any]) -> Dict[str, Union[bool, List[str]]]:
    """
    Validate architecture data before code generation
    """
    errors = []
    
    if not isinstance(architecture, dict):
        errors.append("Architecture must be a dictionary")
        return {"valid": False, "errors": errors}
    
    if 'layers' not in architecture:
        errors.append("Architecture must contain 'layers' field")
    elif not isinstance(architecture['layers'], list):
        errors.append("Architecture layers must be a list")
    elif len(architecture['layers']) == 0:
        errors.append("Architecture must have at least one layer")
    
    return {"valid": len(errors) == 0, "errors": errors}