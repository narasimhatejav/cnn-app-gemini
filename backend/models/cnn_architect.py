import math
from typing import Dict, List, Any, Tuple

class CNNArchitect:
    """
    Generates CNN architecture based on input parameters
    """
    
    def __init__(self):
        self.min_feature_size = 4  # Minimum feature map size before fully connected
        
    def calculate_conv_output_size(self, input_size: int, kernel_size: int, 
                                 stride: int = 1, padding: int = 0) -> int:
        """Calculate output size after convolution"""
        return math.floor((input_size + 2 * padding - kernel_size) / stride) + 1
    
    def calculate_pool_output_size(self, input_size: int, pool_size: int, 
                                 stride: int = None) -> int:
        """Calculate output size after pooling"""
        if stride is None:
            stride = pool_size
        return math.floor((input_size - pool_size) / stride) + 1
    
    def determine_architecture_complexity(self, num_images: int, image_size: int, 
                                        num_classes: int) -> str:
        """Determine if we need a simple, medium, or complex architecture"""
        total_pixels = image_size * image_size
        
        if num_images < 1000 or total_pixels < 32*32 or num_classes <= 5:
            return "simple"
        elif num_images < 50000 or total_pixels < 128*128 or num_classes <= 50:
            return "medium"
        else:
            return "complex"
    
    def generate_conv_layers(self, width: int, height: int, channels: int, 
                           complexity: str) -> Tuple[List[Dict], int, int, int]:
        """Generate convolutional layers based on complexity"""
        layers = []
        current_width, current_height = width, height
        current_channels = channels
        
        # Define layer configurations based on complexity
        if complexity == "simple":
            configs = [
                {"filters": 32, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 64, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2}
            ]
        elif complexity == "medium":
            configs = [
                {"filters": 32, "kernel": 3, "stride": 1, "padding": 1},
                {"filters": 32, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 64, "kernel": 3, "stride": 1, "padding": 1},
                {"filters": 64, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 128, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2}
            ]
        else:  # complex
            configs = [
                {"filters": 64, "kernel": 3, "stride": 1, "padding": 1},
                {"filters": 64, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 128, "kernel": 3, "stride": 1, "padding": 1},
                {"filters": 128, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 256, "kernel": 3, "stride": 1, "padding": 1},
                {"filters": 256, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2},
                {"filters": 512, "kernel": 3, "stride": 1, "padding": 1},
                {"pool": 2}
            ]
        
        for i, config in enumerate(configs):
            if "filters" in config:
                # Convolutional layer
                output_width = self.calculate_conv_output_size(
                    current_width, config["kernel"], config["stride"], config["padding"]
                )
                output_height = self.calculate_conv_output_size(
                    current_height, config["kernel"], config["stride"], config["padding"]
                )
                
                layer = {
                    "type": "conv2d",
                    "name": f"conv_{i+1}",
                    "input_channels": current_channels,
                    "output_channels": config["filters"],
                    "kernel_size": config["kernel"],
                    "stride": config["stride"],
                    "padding": config["padding"],
                    "input_shape": [current_channels, current_height, current_width],
                    "output_shape": [config["filters"], output_height, output_width],
                    "activation": "relu"
                }
                
                layers.append(layer)
                current_channels = config["filters"]
                current_width, current_height = output_width, output_height
                
            elif "pool" in config:
                # Pooling layer
                pool_size = config["pool"]
                output_width = self.calculate_pool_output_size(current_width, pool_size)
                output_height = self.calculate_pool_output_size(current_height, pool_size)
                
                layer = {
                    "type": "maxpool2d",
                    "name": f"pool_{i+1}",
                    "kernel_size": pool_size,
                    "stride": pool_size,
                    "input_shape": [current_channels, current_height, current_width],
                    "output_shape": [current_channels, output_height, output_width]
                }
                
                layers.append(layer)
                current_width, current_height = output_width, output_height
        
        return layers, current_width, current_height, current_channels
    
    def generate_fc_layers(self, feature_size: int, num_classes: int, 
                          complexity: str) -> List[Dict]:
        """Generate fully connected layers"""
        layers = []
        
        # Flatten layer
        layers.append({
            "type": "flatten",
            "name": "flatten",
            "input_size": feature_size,
            "output_size": feature_size
        })
        
        # Hidden layers based on complexity
        current_size = feature_size
        
        if complexity == "simple":
            hidden_sizes = [128]
        elif complexity == "medium":
            hidden_sizes = [512, 128]
        else:  # complex
            hidden_sizes = [1024, 512, 128]
        
        for i, hidden_size in enumerate(hidden_sizes):
            layer = {
                "type": "linear",
                "name": f"fc_{i+1}",
                "input_size": current_size,
                "output_size": hidden_size,
                "activation": "relu",
                "dropout": 0.5 if complexity != "simple" else 0.0
            }
            layers.append(layer)
            current_size = hidden_size
        
        # Output layer
        output_layer = {
            "type": "linear",
            "name": "output",
            "input_size": current_size,
            "output_size": num_classes,
            "activation": "softmax" if num_classes > 2 else "sigmoid"
        }
        layers.append(output_layer)
        
        return layers
    
    def calculate_parameters(self, layers: List[Dict]) -> int:
        """Calculate total number of parameters"""
        total_params = 0
        
        for layer in layers:
            if layer["type"] == "conv2d":
                # Conv2D parameters: (kernel_size * kernel_size * input_channels + 1) * output_channels
                kernel_params = layer["kernel_size"] * layer["kernel_size"] * layer["input_channels"]
                bias_params = layer["output_channels"]
                total_params += (kernel_params + 1) * layer["output_channels"]
                
            elif layer["type"] == "linear":
                # Linear parameters: input_size * output_size + output_size (bias)
                total_params += layer["input_size"] * layer["output_size"] + layer["output_size"]
        
        return total_params
    
    def generate_architecture(self, num_images: int, image_width: int, image_height: int,
                            image_channels: int, num_classes: int) -> Dict[str, Any]:
        """
        Generate complete CNN architecture
        """
        # Determine complexity
        avg_image_size = (image_width + image_height) // 2
        complexity = self.determine_architecture_complexity(num_images, avg_image_size, num_classes)
        
        # Generate convolutional layers
        conv_layers, final_width, final_height, final_channels = self.generate_conv_layers(
            image_width, image_height, image_channels, complexity
        )
        
        # Calculate feature size for fully connected layers
        feature_size = final_width * final_height * final_channels
        
        # Generate fully connected layers
        fc_layers = self.generate_fc_layers(feature_size, num_classes, complexity)
        
        # Combine all layers
        all_layers = conv_layers + fc_layers
        
        # Calculate total parameters
        total_params = self.calculate_parameters(all_layers)
        
        # Create architecture summary
        architecture = {
            "input_shape": [image_channels, image_height, image_width],
            "num_classes": num_classes,
            "complexity": complexity,
            "layers": all_layers,
            "total_parameters": total_params,
            "estimated_memory_mb": self.estimate_memory_usage(all_layers, num_images),
            "metadata": {
                "num_images": num_images,
                "image_dimensions": f"{image_width}x{image_height}x{image_channels}",
                "conv_layers": len(conv_layers),
                "fc_layers": len(fc_layers) - 1,  # Exclude flatten layer
                "final_feature_size": feature_size
            }
        }
        
        return architecture
    
    def estimate_memory_usage(self, layers: List[Dict], num_images: int) -> float:
        """Estimate memory usage in MB"""
        total_memory = 0
        batch_size = min(32, num_images)  # Assume reasonable batch size
        
        for layer in layers:
            if layer["type"] == "conv2d":
                output_shape = layer["output_shape"]
                # Memory for feature maps: batch_size * channels * height * width * 4 bytes (float32)
                layer_memory = batch_size * output_shape[0] * output_shape[1] * output_shape[2] * 4
                total_memory += layer_memory
                
        return total_memory / (1024 * 1024)  # Convert to MB