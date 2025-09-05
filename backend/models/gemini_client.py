import os
import json
import google.generativeai as genai
from typing import Dict, Any, Optional

class GeminiClient:
    """
    Client for interacting with Google Gemini API to generate PyTorch code
    """
    
    def __init__(self):
        self.api_key = os.getenv('GEMINI_API_KEY')
        if not self.api_key:
            raise ValueError("GEMINI_API_KEY environment variable is required")
        
        genai.configure(api_key=self.api_key)
        self.model = genai.GenerativeModel('gemini-2.0-flash-exp')
    
    def create_pytorch_prompt(self, architecture: Dict[str, Any]) -> str:
        """
        Create a detailed prompt for generating PyTorch code
        """
        input_shape = architecture.get('input_shape', [3, 224, 224])
        num_classes = architecture.get('num_classes', 10)
        complexity = architecture.get('complexity', 'medium')
        layers = architecture.get('layers', [])
        
        # Create layer descriptions
        layer_descriptions = []
        for layer in layers:
            if layer['type'] == 'conv2d':
                desc = f"Conv2D layer: {layer['input_channels']} -> {layer['output_channels']} channels, "
                desc += f"kernel={layer['kernel_size']}, stride={layer['stride']}, padding={layer['padding']}, "
                desc += f"activation={layer.get('activation', 'relu')}"
                layer_descriptions.append(desc)
            elif layer['type'] == 'maxpool2d':
                desc = f"MaxPool2D layer: kernel={layer['kernel_size']}, stride={layer['stride']}"
                layer_descriptions.append(desc)
            elif layer['type'] == 'flatten':
                layer_descriptions.append("Flatten layer")
            elif layer['type'] == 'linear':
                desc = f"Linear layer: {layer['input_size']} -> {layer['output_size']}, "
                desc += f"activation={layer.get('activation', 'relu')}"
                if layer.get('dropout', 0) > 0:
                    desc += f", dropout={layer['dropout']}"
                layer_descriptions.append(desc)
        
        prompt = f"""
Generate a complete, production-ready PyTorch CNN implementation based on the following architecture specifications:

**Model Requirements:**
- Input shape: {input_shape} (channels, height, width)
- Number of classes: {num_classes}
- Architecture complexity: {complexity}
- Total layers: {len(layers)}

**Layer Architecture:**
{chr(10).join(f"{i+1}. {desc}" for i, desc in enumerate(layer_descriptions))}

**Code Requirements:**
1. Create a complete PyTorch nn.Module class called 'CNNModel'
2. Include proper __init__ and forward methods
3. Add batch normalization after each convolution layer
4. Include proper dropout for regularization
5. Add detailed comments explaining each layer
6. Include a model summary function
7. Add training and evaluation functions
8. Include data loading example with transforms
9. Add proper error handling and input validation
10. Use modern PyTorch best practices

**Additional Features:**
- Device-agnostic code (CPU/GPU)
- Proper weight initialization
- Learning rate scheduling
- Model checkpointing
- Tensorboard logging setup
- Data augmentation transforms
- Cross-validation support

Please provide clean, well-documented, and complete code that can be run immediately. Include all necessary imports and explain key design decisions in comments.
"""
        return prompt
    
    def generate_architecture_visualization(self, architecture: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate architecture visualization data using Gemini API
        """
        try:
            prompt = f"""
Generate a JSON response for CNN architecture visualization based on the following specifications:

**Architecture Details:**
- Input shape: {architecture.get('input_shape', [3, 224, 224])}
- Number of classes: {architecture.get('num_classes', 10)}
- Complexity: {architecture.get('complexity', 'medium')}
- Total layers: {len(architecture.get('layers', []))}

**Layer Architecture:**
{chr(10).join(f"{i+1}. {layer}" for i, layer in enumerate(architecture.get('layers', [])))}

Please return a JSON object with the following structure:
{{
    "architecture_description": "A detailed description of the CNN architecture and its purpose",
    "layer_flow": "Explanation of how data flows through the layers",
    "design_decisions": [
        "List of key design decisions and rationale"
    ],
    "performance_insights": {{
        "strengths": ["List of architecture strengths"],
        "considerations": ["List of performance considerations"],
        "use_cases": ["List of suitable use cases"]
    }},
    "visualization_data": {{
        "feature_maps": [
            {{
                "layer_name": "conv1",
                "input_size": [224, 224],
                "output_size": [112, 112],
                "receptive_field": "3x3",
                "description": "First convolutional layer description"
            }}
        ],
        "data_flow": [
            {{
                "from": "input",
                "to": "conv1", 
                "transformation": "Convolution + ReLU + Pooling",
                "shape_change": "[3,224,224] -> [64,112,112]"
            }}
        ]
    }}
}}

Return ONLY the JSON object, no additional text or markdown formatting.
"""
            
            response = self.model.generate_content(prompt)
            
            if not response.text:
                raise ValueError("Empty response from Gemini API")
            
            # Try to parse JSON response
            import json
            try:
                visualization_data = json.loads(response.text)
                return {
                    'success': True,
                    'visualization_data': visualization_data
                }
            except json.JSONDecodeError:
                # If not valid JSON, try to extract JSON from response
                text = response.text.strip()
                if text.startswith('```json'):
                    start = text.find('{')
                    end = text.rfind('}') + 1
                    if start != -1 and end != -1:
                        json_str = text[start:end]
                        visualization_data = json.loads(json_str)
                        return {
                            'success': True,
                            'visualization_data': visualization_data
                        }
                
                # Fallback: create basic visualization data
                return {
                    'success': True,
                    'visualization_data': {
                        "architecture_description": response.text[:500] + "..." if len(response.text) > 500 else response.text,
                        "layer_flow": "Data flows through the convolutional layers, pooling layers, and fully connected layers.",
                        "design_decisions": ["Optimized for given input size", "Balanced complexity"],
                        "performance_insights": {
                            "strengths": ["Good performance", "Reasonable complexity"],
                            "considerations": ["Memory usage", "Training time"],
                            "use_cases": ["Image classification", "Feature extraction"]
                        }
                    }
                }
                
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'message': 'Failed to generate architecture visualization using Gemini API'
            }

    def generate_pytorch_code(self, architecture: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generate PyTorch code using Gemini API
        """
        try:
            # Create a JSON-structured prompt for better code generation
            json_prompt = f"""
Generate a comprehensive PyTorch CNN implementation and return the response in JSON format.

**Architecture Specifications:**
- Input shape: {architecture.get('input_shape', [3, 224, 224])}
- Number of classes: {architecture.get('num_classes', 10)}
- Complexity: {architecture.get('complexity', 'medium')}
- Layers: {len(architecture.get('layers', []))}

Please return a JSON object with the following structure:
{{
    "model_code": "Complete PyTorch model implementation with proper imports and class definition",
    "training_code": "Complete training script with data loading, training loop, and validation",
    "requirements": ["List of required packages"],
    "model_summary": {{
        "architecture_name": "Custom CNN",
        "total_parameters": "Estimated parameter count",
        "model_size_mb": "Estimated model size",
        "description": "Brief architecture description"
    }},
    "usage_example": "Code example showing how to use the model",
    "data_preprocessing": "Code for data preprocessing and transforms",
    "visualization_code": "Code for visualizing training progress and model performance"
}}

Make sure all code is production-ready, well-commented, and follows PyTorch best practices.
Return ONLY the JSON object, no additional text or markdown formatting.
"""
            
            # Generate code using Gemini
            response = self.model.generate_content(json_prompt)
            
            if not response.text:
                raise ValueError("Empty response from Gemini API")
            
            # Try to parse JSON response
            import json
            try:
                code_data = json.loads(response.text)
                
                return {
                    'success': True,
                    'model_code': code_data.get('model_code', ''),
                    'training_code': code_data.get('training_code', ''),
                    'requirements': code_data.get('requirements', []),
                    'model_summary': code_data.get('model_summary', {}),
                    'usage_example': code_data.get('usage_example', ''),
                    'data_preprocessing': code_data.get('data_preprocessing', ''),
                    'visualization_code': code_data.get('visualization_code', ''),
                    'architecture_summary': {
                        'input_shape': architecture.get('input_shape'),
                        'num_classes': architecture.get('num_classes'),
                        'total_parameters': architecture.get('total_parameters'),
                        'complexity': architecture.get('complexity'),
                        'estimated_memory_mb': architecture.get('estimated_memory_mb')
                    },
                    'usage_instructions': self._generate_usage_instructions(architecture)
                }
                
            except json.JSONDecodeError:
                # Fallback: try to extract code from markdown blocks
                code_text = response.text
                
                # Try to extract code from markdown code blocks
                if '```python' in code_text:
                    start = code_text.find('```python') + 9
                    end = code_text.find('```', start)
                    if end != -1:
                        code_text = code_text[start:end].strip()
                elif '```' in code_text:
                    start = code_text.find('```') + 3
                    end = code_text.find('```', start)
                    if end != -1:
                        code_text = code_text[start:end].strip()
                
                # Generate fallback training script
                num_classes = architecture.get('num_classes', 10)
                training_prompt = f"""
Generate a training script for the CNN model with the following specifications:
- Input shape: {architecture.get('input_shape', [3, 224, 224])}
- Number of classes: {num_classes}
- Include data loading, training loop, validation, and model saving
- Use appropriate loss function and optimizer
- Include progress tracking and visualization
- Make it production-ready with proper error handling
"""
                
                training_response = self.model.generate_content(training_prompt)
                training_code = training_response.text if training_response.text else ""
                
                # Clean training code
                if '```python' in training_code:
                    start = training_code.find('```python') + 9
                    end = training_code.find('```', start)
                    if end != -1:
                        training_code = training_code[start:end].strip()
                elif '```' in training_code:
                    start = training_code.find('```') + 3
                    end = training_code.find('```', start)
                    if end != -1:
                        training_code = training_code[start:end].strip()
                
                return {
                    'success': True,
                    'model_code': code_text,
                    'training_code': training_code,
                    'requirements': ['torch', 'torchvision', 'numpy', 'matplotlib', 'tensorboard'],
                    'model_summary': {
                        'architecture_name': 'Custom CNN',
                        'total_parameters': 'Unknown',
                        'model_size_mb': 'Unknown',
                        'description': 'CNN architecture generated by Gemini'
                    },
                    'usage_example': '',
                    'data_preprocessing': '',
                    'visualization_code': '',
                    'architecture_summary': {
                        'input_shape': architecture.get('input_shape'),
                        'num_classes': architecture.get('num_classes'),
                        'total_parameters': architecture.get('total_parameters'),
                        'complexity': architecture.get('complexity'),
                        'estimated_memory_mb': architecture.get('estimated_memory_mb')
                    },
                    'usage_instructions': self._generate_usage_instructions(architecture)
                }
            
        except Exception as e:
            return {
                'success': False,
                'error': str(e),
                'message': 'Failed to generate PyTorch code using Gemini API'
            }
    
    def _generate_usage_instructions(self, architecture: Dict[str, Any]) -> str:
        """
        Generate usage instructions for the generated code
        """
        input_shape = architecture.get('input_shape', [3, 224, 224])
        num_classes = architecture.get('num_classes', 10)
        
        instructions = f"""
# Usage Instructions

## 1. Environment Setup
```bash
pip install torch torchvision tensorboard numpy matplotlib pillow
```

## 2. Model Initialization
```python
model = CNNModel(num_classes={num_classes})
print(model)
```

## 3. Input Requirements
- Input shape: {input_shape} (channels, height, width)
- Batch dimension will be added automatically
- Ensure your images are preprocessed to match this shape

## 4. Training
Run the training script with your dataset. Make sure to organize your data in the following structure:
```
dataset/
├── train/
│   ├── class1/
│   ├── class2/
│   └── ...
└── val/
    ├── class1/
    ├── class2/
    └── ...
```

## 5. Key Features
- Automatic device detection (GPU/CPU)
- Built-in data augmentation
- Model checkpointing
- Tensorboard logging
- Cross-validation support

## 6. Customization
Modify the hyperparameters in the training script:
- Learning rate
- Batch size
- Number of epochs
- Data augmentation parameters
"""
        return instructions
    
    def validate_api_key(self) -> bool:
        """
        Validate if the Gemini API key is working
        """
        try:
            test_response = self.model.generate_content("Hello, this is a test.")
            return bool(test_response.text)
        except Exception:
            return False