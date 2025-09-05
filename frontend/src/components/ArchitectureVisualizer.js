import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Brain, Layers, ArrowRight, Database, Zap, MemoryStick, TrendingUp, Square, Circle, Hexagon, Eye, Loader2, AlertCircle, Lightbulb, Target, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import axios from 'axios';
import { API_BASE_URL } from '../lib/utils';
const getLayerIcon = (type) => {
    switch (type) {
        case 'conv2d':
            return _jsx(Square, { className: "h-4 w-4" });
        case 'maxpool2d':
            return _jsx(Circle, { className: "h-4 w-4" });
        case 'linear':
            return _jsx(Hexagon, { className: "h-4 w-4" });
        default:
            return _jsx(Layers, { className: "h-4 w-4" });
    }
};
const getLayerColor = (type) => {
    switch (type) {
        case 'conv2d':
            return 'bg-blue-500';
        case 'maxpool2d':
            return 'bg-green-500';
        case 'linear':
            return 'bg-purple-500';
        case 'flatten':
            return 'bg-orange-500';
        default:
            return 'bg-gray-500';
    }
};
const formatNumber = (num) => {
    if (num >= 1000000) {
        return `${(num / 1000000).toFixed(1)}M`;
    }
    else if (num >= 1000) {
        return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toString();
};
const LayerCard = ({ layer, index, totalLayers }) => {
    const renderLayerDetails = () => {
        switch (layer.type) {
            case 'conv2d':
                return (_jsxs("div", { className: "space-y-1 text-xs", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Filters:" }), _jsx("span", { children: layer.output_channels })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Kernel:" }), _jsxs("span", { children: [layer.kernel_size, "\u00D7", layer.kernel_size] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Stride:" }), _jsx("span", { children: layer.stride })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Padding:" }), _jsx("span", { children: layer.padding })] }), layer.output_shape && (_jsxs("div", { className: "flex justify-between font-medium", children: [_jsx("span", { children: "Output:" }), _jsx("span", { children: layer.output_shape.join('×') })] }))] }));
            case 'maxpool2d':
                return (_jsxs("div", { className: "space-y-1 text-xs", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Pool Size:" }), _jsxs("span", { children: [layer.kernel_size, "\u00D7", layer.kernel_size] })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Stride:" }), _jsx("span", { children: layer.stride })] }), layer.output_shape && (_jsxs("div", { className: "flex justify-between font-medium", children: [_jsx("span", { children: "Output:" }), _jsx("span", { children: layer.output_shape.join('×') })] }))] }));
            case 'linear':
                return (_jsxs("div", { className: "space-y-1 text-xs", children: [_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "In Features:" }), _jsx("span", { children: formatNumber(layer.input_size || 0) })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Out Features:" }), _jsx("span", { children: formatNumber(layer.output_size || 0) })] }), layer.dropout && layer.dropout > 0 && (_jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Dropout:" }), _jsx("span", { children: layer.dropout })] })), _jsxs("div", { className: "flex justify-between font-medium", children: [_jsx("span", { children: "Activation:" }), _jsx("span", { className: "capitalize", children: layer.activation })] })] }));
            case 'flatten':
                return (_jsxs("div", { className: "space-y-1 text-xs", children: [_jsxs("div", { className: "flex justify-between font-medium", children: [_jsx("span", { children: "Operation:" }), _jsx("span", { children: "Reshape to 1D" })] }), _jsxs("div", { className: "flex justify-between", children: [_jsx("span", { children: "Output Size:" }), _jsx("span", { children: formatNumber(layer.output_size || 0) })] })] }));
            default:
                return null;
        }
    };
    return (_jsxs("div", { className: "flex items-center space-x-4", children: [_jsxs("div", { className: "relative", children: [_jsx("div", { className: `w-16 h-12 ${getLayerColor(layer.type)} rounded-lg flex items-center justify-center text-white shadow-sm`, children: getLayerIcon(layer.type) }), _jsx("div", { className: "absolute -top-2 -right-2 bg-background border rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium", children: index + 1 })] }), _jsxs("div", { className: "flex-1 min-w-0", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-2", children: [_jsx("h4", { className: "font-medium capitalize", children: layer.type.replace('2d', '2D') }), _jsx(Badge, { variant: "secondary", className: "text-xs", children: layer.name }), layer.activation && layer.activation !== 'linear' && (_jsx(Badge, { variant: "outline", className: "text-xs capitalize", children: layer.activation }))] }), renderLayerDetails()] }), index < totalLayers - 1 && (_jsx(ArrowRight, { className: "h-4 w-4 text-muted-foreground flex-shrink-0" }))] }));
};
export default function ArchitectureVisualizer({ architecture }) {
    const [visualizationData, setVisualizationData] = useState(null);
    const [isGeneratingViz, setIsGeneratingViz] = useState(false);
    const [vizError, setVizError] = useState(null);
    const generateVisualization = async () => {
        if (!architecture)
            return;
        setIsGeneratingViz(true);
        setVizError(null);
        try {
            const response = await axios.post(`${API_BASE_URL}/generate-visualization`, {
                architecture
            });
            if (response.data.success) {
                setVisualizationData(response.data.visualization_data);
            }
            else {
                setVizError(response.data.error || 'Failed to generate visualization');
            }
        }
        catch (error) {
            console.error('Error generating visualization:', error);
            setVizError(error.response?.data?.error ||
                error.response?.data?.message ||
                'Failed to connect to the server');
        }
        finally {
            setIsGeneratingViz(false);
        }
    };
    if (!architecture) {
        return (_jsxs(Card, { className: "w-full", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx(Brain, { className: "h-6 w-6" }), "CNN Architecture"] }), _jsx(CardDescription, { children: "Generate an architecture to view the network structure" })] }), _jsx(CardContent, { children: _jsx("div", { className: "flex items-center justify-center h-32 text-muted-foreground", children: _jsxs("div", { className: "text-center", children: [_jsx(Brain, { className: "h-8 w-8 mx-auto mb-2 opacity-50" }), _jsx("p", { children: "No architecture generated yet" })] }) }) })] }));
    }
    // Safely destructure architecture with fallbacks
    const { layers = [], total_parameters = 0, estimated_memory_mb = 0, complexity = 'unknown', metadata = {}, input_shape = [], num_classes = 0 } = architecture || {};
    return (_jsxs(Card, { className: "w-full", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx(Brain, { className: "h-6 w-6" }), "CNN Architecture"] }), _jsxs(CardDescription, { children: [layers.length, " layers \u2022 ", formatNumber(total_parameters), " parameters \u2022 ", complexity, " complexity"] })] }), _jsxs(CardContent, { className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4", children: [_jsxs("div", { className: "bg-muted/50 p-3 rounded-lg", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx(Database, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { className: "text-sm font-medium", children: "Parameters" })] }), _jsx("p", { className: "text-lg font-bold", children: formatNumber(total_parameters) })] }), _jsxs("div", { className: "bg-muted/50 p-3 rounded-lg", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx(MemoryStick, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { className: "text-sm font-medium", children: "Memory" })] }), _jsxs("p", { className: "text-lg font-bold", children: [estimated_memory_mb.toFixed(1), "MB"] })] }), _jsxs("div", { className: "bg-muted/50 p-3 rounded-lg", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx(Layers, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { className: "text-sm font-medium", children: "Layers" })] }), _jsx("p", { className: "text-lg font-bold", children: layers.length })] }), _jsxs("div", { className: "bg-muted/50 p-3 rounded-lg", children: [_jsxs("div", { className: "flex items-center space-x-2 mb-1", children: [_jsx(TrendingUp, { className: "h-4 w-4 text-muted-foreground" }), _jsx("span", { className: "text-sm font-medium", children: "Complexity" })] }), _jsx("p", { className: "text-lg font-bold capitalize", children: complexity })] })] }), _jsxs("div", { className: "bg-muted/30 p-4 rounded-lg", children: [_jsxs("h3", { className: "font-medium mb-2 flex items-center gap-2", children: [_jsx(Square, { className: "h-4 w-4" }), "Input Configuration"] }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 text-sm", children: [_jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Shape:" }), _jsx("span", { className: "ml-2 font-medium", children: input_shape.length > 0 ? input_shape.join('×') : 'N/A' })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Dataset Size:" }), _jsx("span", { className: "ml-2 font-medium", children: formatNumber(metadata.num_images || 0) })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Classes:" }), _jsx("span", { className: "ml-2 font-medium", children: num_classes })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Dimensions:" }), _jsx("span", { className: "ml-2 font-medium", children: metadata.image_dimensions || 'N/A' })] })] })] }), _jsxs("div", { className: "space-y-4", children: [_jsxs("h3", { className: "font-medium flex items-center gap-2", children: [_jsx(Layers, { className: "h-4 w-4" }), "Network Architecture"] }), _jsx("div", { className: "space-y-4 max-h-96 overflow-y-auto", children: layers.map((layer, index) => (_jsx(LayerCard, { layer: layer, index: index, totalLayers: layers.length }, `${layer.name}-${index}`))) })] }), _jsxs("div", { className: "border-t pt-6 space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "font-medium flex items-center gap-2", children: [_jsx(Eye, { className: "h-4 w-4" }), "AI-Powered Architecture Insights"] }), !visualizationData && !isGeneratingViz && (_jsxs(Button, { onClick: generateVisualization, size: "sm", className: "flex items-center gap-2", children: [_jsx(Zap, { className: "h-4 w-4" }), "Generate Visualization"] }))] }), isGeneratingViz && (_jsxs("div", { className: "bg-muted/50 p-6 rounded-lg text-center", children: [_jsx(Loader2, { className: "h-6 w-6 animate-spin mx-auto mb-3 text-primary" }), _jsx("p", { className: "font-medium", children: "Generating AI Insights..." }), _jsx("p", { className: "text-sm text-muted-foreground", children: "Analyzing architecture with Gemini 2.0 Flash" })] })), vizError && (_jsx("div", { className: "border border-destructive/50 rounded-lg p-4 bg-destructive/10", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx(AlertCircle, { className: "h-5 w-5 text-destructive mt-0.5" }), _jsxs("div", { children: [_jsx("h4", { className: "font-medium text-destructive", children: "Visualization Failed" }), _jsx("p", { className: "text-sm text-destructive mt-1", children: vizError }), _jsx(Button, { onClick: generateVisualization, size: "sm", variant: "outline", className: "mt-3", children: "Try Again" })] })] }) })), visualizationData && (_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-muted/30 p-4 rounded-lg", children: [_jsxs("h4", { className: "font-medium mb-2 flex items-center gap-2", children: [_jsx(Lightbulb, { className: "h-4 w-4" }), "Architecture Overview"] }), _jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: visualizationData.architecture_description })] }), _jsxs("div", { className: "bg-muted/30 p-4 rounded-lg", children: [_jsxs("h4", { className: "font-medium mb-3 flex items-center gap-2", children: [_jsx(Target, { className: "h-4 w-4" }), "Key Design Decisions"] }), _jsx("ul", { className: "space-y-2", children: visualizationData.design_decisions.map((decision, index) => (_jsxs("li", { className: "flex items-start gap-2 text-sm", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" }), _jsx("span", { className: "text-muted-foreground", children: decision })] }, index))) })] }), _jsxs("div", { className: "grid md:grid-cols-3 gap-4", children: [_jsxs("div", { className: "bg-green-50 dark:bg-green-950/30 p-4 rounded-lg", children: [_jsx("h5", { className: "font-medium text-green-700 dark:text-green-400 mb-2", children: "Strengths" }), _jsx("ul", { className: "space-y-1", children: visualizationData.performance_insights.strengths.map((strength, index) => (_jsxs("li", { className: "text-sm text-green-600 dark:text-green-300", children: ["\u2022 ", strength] }, index))) })] }), _jsxs("div", { className: "bg-yellow-50 dark:bg-yellow-950/30 p-4 rounded-lg", children: [_jsx("h5", { className: "font-medium text-yellow-700 dark:text-yellow-400 mb-2", children: "Considerations" }), _jsx("ul", { className: "space-y-1", children: visualizationData.performance_insights.considerations.map((consideration, index) => (_jsxs("li", { className: "text-sm text-yellow-600 dark:text-yellow-300", children: ["\u2022 ", consideration] }, index))) })] }), _jsxs("div", { className: "bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg", children: [_jsx("h5", { className: "font-medium text-blue-700 dark:text-blue-400 mb-2", children: "Use Cases" }), _jsx("ul", { className: "space-y-1", children: visualizationData.performance_insights.use_cases.map((useCase, index) => (_jsxs("li", { className: "text-sm text-blue-600 dark:text-blue-300", children: ["\u2022 ", useCase] }, index))) })] })] }), _jsxs("div", { className: "bg-muted/30 p-4 rounded-lg", children: [_jsxs("h4", { className: "font-medium mb-3 flex items-center gap-2", children: [_jsx(ArrowRight, { className: "h-4 w-4" }), "Data Flow Analysis"] }), _jsx("p", { className: "text-sm text-muted-foreground leading-relaxed", children: visualizationData.layer_flow })] })] }))] }), _jsxs("div", { className: "border-t pt-4", children: [_jsx("h4", { className: "font-medium mb-3 text-sm", children: "Layer Types" }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3 text-xs", children: [_jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-4 h-4 bg-blue-500 rounded flex items-center justify-center", children: _jsx(Square, { className: "h-2 w-2 text-white" }) }), _jsx("span", { children: "Convolution" })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-4 h-4 bg-green-500 rounded flex items-center justify-center", children: _jsx(Circle, { className: "h-2 w-2 text-white" }) }), _jsx("span", { children: "Max Pooling" })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-4 h-4 bg-purple-500 rounded flex items-center justify-center", children: _jsx(Hexagon, { className: "h-2 w-2 text-white" }) }), _jsx("span", { children: "Linear/Dense" })] }), _jsxs("div", { className: "flex items-center space-x-2", children: [_jsx("div", { className: "w-4 h-4 bg-orange-500 rounded flex items-center justify-center", children: _jsx(Layers, { className: "h-2 w-2 text-white" }) }), _jsx("span", { children: "Flatten" })] })] })] })] })] }));
}
// Create missing Badge component
const BadgeComponent = React.forwardRef(({ className, variant = "default", ...props }, ref) => {
    const variants = {
        default: "bg-primary text-primary-foreground hover:bg-primary/80",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
        outline: "text-foreground border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    };
    return (_jsx("div", { ref: ref, className: `inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant]} ${className}`, ...props }));
});
BadgeComponent.displayName = "Badge";
// Export Badge for use in other components
export { BadgeComponent as Badge };
