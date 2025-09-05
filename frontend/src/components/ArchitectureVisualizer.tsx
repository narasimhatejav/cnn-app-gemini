import React, { useState } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card'
import { Badge } from './ui/badge'
import { CNNArchitecture, CNNLayer } from '../lib/utils'
import { 
  Brain, 
  Layers, 
  ArrowRight, 
  Database, 
  Zap, 
  MemoryStick, 
  TrendingUp,
  Square,
  Circle,
  Hexagon,
  Eye,
  Loader2,
  AlertCircle,
  Lightbulb,
  Target,
  CheckCircle
} from 'lucide-react'
import { Button } from './ui/button'
import axios from 'axios'
import { API_BASE_URL } from '../lib/utils'

interface ArchitectureVisualizerProps {
  architecture: CNNArchitecture | null
}

interface VisualizationData {
  architecture_description: string
  layer_flow: string
  design_decisions: string[]
  performance_insights: {
    strengths: string[]
    considerations: string[]
    use_cases: string[]
  }
  visualization_data?: {
    feature_maps: Array<{
      layer_name: string
      input_size: number[]
      output_size: number[]
      receptive_field: string
      description: string
    }>
    data_flow: Array<{
      from: string
      to: string
      transformation: string
      shape_change: string
    }>
  }
}

const getLayerIcon = (type: string) => {
  switch (type) {
    case 'conv2d':
      return <Square className="h-4 w-4" />
    case 'maxpool2d':
      return <Circle className="h-4 w-4" />
    case 'linear':
      return <Hexagon className="h-4 w-4" />
    default:
      return <Layers className="h-4 w-4" />
  }
}

const getLayerColor = (type: string) => {
  switch (type) {
    case 'conv2d':
      return 'bg-blue-500'
    case 'maxpool2d':
      return 'bg-green-500'
    case 'linear':
      return 'bg-purple-500'
    case 'flatten':
      return 'bg-orange-500'
    default:
      return 'bg-gray-500'
  }
}

const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`
  } else if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`
  }
  return num.toString()
}

const LayerCard: React.FC<{ layer: CNNLayer; index: number; totalLayers: number }> = ({ layer, index, totalLayers }) => {
  const renderLayerDetails = () => {
    switch (layer.type) {
      case 'conv2d':
        return (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Filters:</span>
              <span>{layer.output_channels}</span>
            </div>
            <div className="flex justify-between">
              <span>Kernel:</span>
              <span>{layer.kernel_size}×{layer.kernel_size}</span>
            </div>
            <div className="flex justify-between">
              <span>Stride:</span>
              <span>{layer.stride}</span>
            </div>
            <div className="flex justify-between">
              <span>Padding:</span>
              <span>{layer.padding}</span>
            </div>
            {layer.output_shape && (
              <div className="flex justify-between font-medium">
                <span>Output:</span>
                <span>{layer.output_shape.join('×')}</span>
              </div>
            )}
          </div>
        )
      case 'maxpool2d':
        return (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>Pool Size:</span>
              <span>{layer.kernel_size}×{layer.kernel_size}</span>
            </div>
            <div className="flex justify-between">
              <span>Stride:</span>
              <span>{layer.stride}</span>
            </div>
            {layer.output_shape && (
              <div className="flex justify-between font-medium">
                <span>Output:</span>
                <span>{layer.output_shape.join('×')}</span>
              </div>
            )}
          </div>
        )
      case 'linear':
        return (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between">
              <span>In Features:</span>
              <span>{formatNumber(layer.input_size || 0)}</span>
            </div>
            <div className="flex justify-between">
              <span>Out Features:</span>
              <span>{formatNumber(layer.output_size || 0)}</span>
            </div>
            {layer.dropout && layer.dropout > 0 && (
              <div className="flex justify-between">
                <span>Dropout:</span>
                <span>{layer.dropout}</span>
              </div>
            )}
            <div className="flex justify-between font-medium">
              <span>Activation:</span>
              <span className="capitalize">{layer.activation}</span>
            </div>
          </div>
        )
      case 'flatten':
        return (
          <div className="space-y-1 text-xs">
            <div className="flex justify-between font-medium">
              <span>Operation:</span>
              <span>Reshape to 1D</span>
            </div>
            <div className="flex justify-between">
              <span>Output Size:</span>
              <span>{formatNumber(layer.output_size || 0)}</span>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex items-center space-x-4">
      <div className="relative">
        <div className={`w-16 h-12 ${getLayerColor(layer.type)} rounded-lg flex items-center justify-center text-white shadow-sm`}>
          {getLayerIcon(layer.type)}
        </div>
        <div className="absolute -top-2 -right-2 bg-background border rounded-full w-6 h-6 flex items-center justify-center text-xs font-medium">
          {index + 1}
        </div>
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center space-x-2 mb-2">
          <h4 className="font-medium capitalize">{layer.type.replace('2d', '2D')}</h4>
          <Badge variant="secondary" className="text-xs">
            {layer.name}
          </Badge>
          {layer.activation && layer.activation !== 'linear' && (
            <Badge variant="outline" className="text-xs capitalize">
              {layer.activation}
            </Badge>
          )}
        </div>
        {renderLayerDetails()}
      </div>

      {index < totalLayers - 1 && (
        <ArrowRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      )}
    </div>
  )
}

export default function ArchitectureVisualizer({ architecture }: ArchitectureVisualizerProps) {
  const [visualizationData, setVisualizationData] = useState<VisualizationData | null>(null)
  const [isGeneratingViz, setIsGeneratingViz] = useState(false)
  const [vizError, setVizError] = useState<string | null>(null)

  const generateVisualization = async () => {
    if (!architecture) return

    setIsGeneratingViz(true)
    setVizError(null)

    try {
      const response = await axios.post(`${API_BASE_URL}/generate-visualization`, {
        architecture
      })

      if (response.data.success) {
        setVisualizationData(response.data.visualization_data)
      } else {
        setVizError(response.data.error || 'Failed to generate visualization')
      }
    } catch (error: any) {
      console.error('Error generating visualization:', error)
      setVizError(
        error.response?.data?.error || 
        error.response?.data?.message || 
        'Failed to connect to the server'
      )
    } finally {
      setIsGeneratingViz(false)
    }
  }
  if (!architecture) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-6 w-6" />
            CNN Architecture
          </CardTitle>
          <CardDescription>
            Generate an architecture to view the network structure
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            <div className="text-center">
              <Brain className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No architecture generated yet</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  // Safely destructure architecture with fallbacks
  const {
    layers = [],
    total_parameters = 0,
    estimated_memory_mb = 0,
    complexity = 'unknown',
    metadata = {},
    input_shape = [],
    num_classes = 0
  } = architecture || {}

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-6 w-6" />
          CNN Architecture
        </CardTitle>
        <CardDescription>
          {layers.length} layers • {formatNumber(total_parameters)} parameters • {complexity} complexity
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Architecture Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <Database className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Parameters</span>
            </div>
            <p className="text-lg font-bold">{formatNumber(total_parameters)}</p>
          </div>
          
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <MemoryStick className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Memory</span>
            </div>
            <p className="text-lg font-bold">{estimated_memory_mb.toFixed(1)}MB</p>
          </div>
          
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <Layers className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Layers</span>
            </div>
            <p className="text-lg font-bold">{layers.length}</p>
          </div>
          
          <div className="bg-muted/50 p-3 rounded-lg">
            <div className="flex items-center space-x-2 mb-1">
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm font-medium">Complexity</span>
            </div>
            <p className="text-lg font-bold capitalize">{complexity}</p>
          </div>
        </div>

        {/* Input Information */}
        <div className="bg-muted/30 p-4 rounded-lg">
          <h3 className="font-medium mb-2 flex items-center gap-2">
            <Square className="h-4 w-4" />
            Input Configuration
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Shape:</span>
              <span className="ml-2 font-medium">{input_shape.length > 0 ? input_shape.join('×') : 'N/A'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Dataset Size:</span>
              <span className="ml-2 font-medium">{formatNumber(metadata.num_images || 0)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Classes:</span>
              <span className="ml-2 font-medium">{num_classes}</span>
            </div>
            <div>
              <span className="text-muted-foreground">Dimensions:</span>
              <span className="ml-2 font-medium">{metadata.image_dimensions || 'N/A'}</span>
            </div>
          </div>
        </div>

        {/* Layer Visualization */}
        <div className="space-y-4">
          <h3 className="font-medium flex items-center gap-2">
            <Layers className="h-4 w-4" />
            Network Architecture
          </h3>
          
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {layers.map((layer, index) => (
              <LayerCard key={`${layer.name}-${index}`} layer={layer} index={index} totalLayers={layers.length} />
            ))}
          </div>
        </div>

        {/* AI-Powered Visualization Section */}
        <div className="border-t pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-medium flex items-center gap-2">
              <Eye className="h-4 w-4" />
              AI-Powered Architecture Insights
            </h3>
            {!visualizationData && !isGeneratingViz && (
              <Button onClick={generateVisualization} size="sm" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Generate Visualization
              </Button>
            )}
          </div>

          {isGeneratingViz && (
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Loader2 className="h-6 w-6 animate-spin mx-auto mb-3 text-primary" />
              <p className="font-medium">Generating AI Insights...</p>
              <p className="text-sm text-muted-foreground">Analyzing architecture with Gemini 2.0 Flash</p>
            </div>
          )}

          {vizError && (
            <div className="border border-destructive/50 rounded-lg p-4 bg-destructive/10">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
                <div>
                  <h4 className="font-medium text-destructive">Visualization Failed</h4>
                  <p className="text-sm text-destructive mt-1">{vizError}</p>
                  <Button onClick={generateVisualization} size="sm" variant="outline" className="mt-3">
                    Try Again
                  </Button>
                </div>
              </div>
            </div>
          )}

          {visualizationData && (
            <div className="space-y-6">
              {/* Architecture Description */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Architecture Overview
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {visualizationData.architecture_description}
                </p>
              </div>

              {/* Design Decisions */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Key Design Decisions
                </h4>
                <ul className="space-y-2">
                  {visualizationData.design_decisions.map((decision, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{decision}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Performance Insights */}
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg">
                  <h5 className="font-medium text-green-700 dark:text-green-400 mb-2">Strengths</h5>
                  <ul className="space-y-1">
                    {visualizationData.performance_insights.strengths.map((strength, index) => (
                      <li key={index} className="text-sm text-green-600 dark:text-green-300">
                        • {strength}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-yellow-50 dark:bg-yellow-950/30 p-4 rounded-lg">
                  <h5 className="font-medium text-yellow-700 dark:text-yellow-400 mb-2">Considerations</h5>
                  <ul className="space-y-1">
                    {visualizationData.performance_insights.considerations.map((consideration, index) => (
                      <li key={index} className="text-sm text-yellow-600 dark:text-yellow-300">
                        • {consideration}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg">
                  <h5 className="font-medium text-blue-700 dark:text-blue-400 mb-2">Use Cases</h5>
                  <ul className="space-y-1">
                    {visualizationData.performance_insights.use_cases.map((useCase, index) => (
                      <li key={index} className="text-sm text-blue-600 dark:text-blue-300">
                        • {useCase}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Data Flow */}
              <div className="bg-muted/30 p-4 rounded-lg">
                <h4 className="font-medium mb-3 flex items-center gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Data Flow Analysis
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {visualizationData.layer_flow}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Layer Type Legend */}
        <div className="border-t pt-4">
          <h4 className="font-medium mb-3 text-sm">Layer Types</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-blue-500 rounded flex items-center justify-center">
                <Square className="h-2 w-2 text-white" />
              </div>
              <span>Convolution</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-green-500 rounded flex items-center justify-center">
                <Circle className="h-2 w-2 text-white" />
              </div>
              <span>Max Pooling</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-purple-500 rounded flex items-center justify-center">
                <Hexagon className="h-2 w-2 text-white" />
              </div>
              <span>Linear/Dense</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 bg-orange-500 rounded flex items-center justify-center">
                <Layers className="h-2 w-2 text-white" />
              </div>
              <span>Flatten</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// Create missing Badge component
const BadgeComponent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement> & {
    variant?: "default" | "secondary" | "destructive" | "outline"
  }
>(({ className, variant = "default", ...props }, ref) => {
  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/80",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
    outline: "text-foreground border border-input bg-background hover:bg-accent hover:text-accent-foreground",
  }
  
  return (
    <div
      ref={ref}
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant]} ${className}`}
      {...props}
    />
  )
})
BadgeComponent.displayName = "Badge"

// Export Badge for use in other components
export { BadgeComponent as Badge }