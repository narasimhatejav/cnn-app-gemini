import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card'
import { Button } from './ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'
import { Badge } from './ui/badge'
import { CNNArchitecture, GeneratedCode, API_BASE_URL } from '../lib/utils'
import axios from 'axios'
import { 
  Code2, 
  Download, 
  Copy, 
  Loader2, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Zap,
  PlayCircle,
  Settings
} from 'lucide-react'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface CodeGeneratorProps {
  architecture: CNNArchitecture | null
}

export default function CodeGenerator({ architecture }: CodeGeneratorProps) {
  const [generatedCode, setGeneratedCode] = useState<GeneratedCode | null>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedStates, setCopiedStates] = useState<{ [key: string]: boolean }>({})

  // Reset generated code when architecture changes
  useEffect(() => {
    if (architecture) {
      setGeneratedCode(null)
      setError(null)
    }
  }, [architecture])

  const generateCode = async () => {
    if (!architecture) return

    setIsGenerating(true)
    setError(null)

    try {
      const response = await axios.post(`${API_BASE_URL}/generate-code`, {
        architecture
      })

      if (response.data.success) {
        setGeneratedCode(response.data)
      } else {
        setError(response.data.error || 'Failed to generate code')
      }
    } catch (error: any) {
      console.error('Error generating code:', error)
      setError(
        error.response?.data?.error || 
        error.response?.data?.message || 
        'Failed to connect to the server'
      )
    } finally {
      setIsGenerating(false)
    }
  }

  const copyToClipboard = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedStates(prev => ({ ...prev, [key]: true }))
      setTimeout(() => {
        setCopiedStates(prev => ({ ...prev, [key]: false }))
      }, 2000)
    } catch (error) {
      console.error('Failed to copy to clipboard:', error)
    }
  }

  const downloadCode = (code: string, filename: string) => {
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (!architecture) {
    return (
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-6 w-6" />
            PyTorch Code Generator
          </CardTitle>
          <CardDescription>
            Generate an architecture first to create PyTorch code
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32 text-muted-foreground">
            <div className="text-center">
              <Code2 className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No architecture available</p>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Code2 className="h-6 w-6" />
          PyTorch Code Generator
        </CardTitle>
        <CardDescription className="flex items-center gap-2">
          Generate production-ready PyTorch code using Gemini AI
          <Badge variant="secondary" className="ml-2">
            <Zap className="h-3 w-3 mr-1" />
            AI-Powered
          </Badge>
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {!generatedCode && !isGenerating && (
          <div className="text-center space-y-4">
            <div className="bg-muted/50 p-6 rounded-lg">
              <h3 className="font-medium mb-2">Ready to Generate Code</h3>
              <p className="text-sm text-muted-foreground mb-4">
                This will create a complete PyTorch implementation including:
              </p>
              <ul className="text-sm text-left space-y-1 mb-4">
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Complete CNN model class
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Training and evaluation loops
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Data loading and preprocessing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Model checkpointing and logging
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  Usage instructions and best practices
                </li>
              </ul>
            </div>
            <Button onClick={generateCode} size="lg" className="w-full max-w-md">
              <PlayCircle className="mr-2 h-4 w-4" />
              Generate PyTorch Code
            </Button>
          </div>
        )}

        {isGenerating && (
          <div className="text-center space-y-4">
            <div className="bg-muted/50 p-6 rounded-lg">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
              <h3 className="font-medium mb-2">Generating Code...</h3>
              <p className="text-sm text-muted-foreground">
                This may take a few moments while our AI creates your custom PyTorch implementation
              </p>
            </div>
          </div>
        )}

        {error && (
          <div className="border border-destructive/50 rounded-lg p-4 bg-destructive/10">
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
              <div>
                <h4 className="font-medium text-destructive">Code Generation Failed</h4>
                <p className="text-sm text-destructive mt-1">{error}</p>
                <Button 
                  onClick={generateCode} 
                  size="sm" 
                  variant="outline" 
                  className="mt-3"
                >
                  Try Again
                </Button>
              </div>
            </div>
          </div>
        )}

        {generatedCode && (
          <div className="space-y-4">
            {/* Architecture Summary */}
            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-medium mb-3 flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Generated Model Summary
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Input Shape:</span>
                  <span className="ml-2 font-medium">
                    {generatedCode.architecture_summary.input_shape.join('×')}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Classes:</span>
                  <span className="ml-2 font-medium">
                    {generatedCode.architecture_summary.num_classes}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Parameters:</span>
                  <span className="ml-2 font-medium">
                    {(generatedCode.architecture_summary.total_parameters / 1000000).toFixed(1)}M
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Complexity:</span>
                  <span className="ml-2 font-medium capitalize">
                    {generatedCode.architecture_summary.complexity}
                  </span>
                </div>
              </div>
            </div>

            {/* Code Tabs */}
            <Tabs defaultValue="model" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="model" className="flex items-center gap-2">
                  <Code2 className="h-4 w-4" />
                  Model Code
                </TabsTrigger>
                <TabsTrigger value="training" className="flex items-center gap-2">
                  <PlayCircle className="h-4 w-4" />
                  Training Script
                </TabsTrigger>
                <TabsTrigger value="instructions" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Instructions
                </TabsTrigger>
              </TabsList>

              <TabsContent value="model" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">CNN Model Implementation</h3>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(generatedCode.model_code, 'model')}
                    >
                      {copiedStates.model ? (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      {copiedStates.model ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => downloadCode(generatedCode.model_code, 'cnn_model.py')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                <div className="rounded-lg overflow-hidden border">
                  <SyntaxHighlighter
                    language="python"
                    style={oneDark}
                    customStyle={{
                      margin: 0,
                      fontSize: '14px',
                      maxHeight: '500px',
                      overflow: 'auto'
                    }}
                  >
                    {generatedCode.model_code}
                  </SyntaxHighlighter>
                </div>
              </TabsContent>

              <TabsContent value="training" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Training Script</h3>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(generatedCode.training_code, 'training')}
                    >
                      {copiedStates.training ? (
                        <CheckCircle className="h-4 w-4 mr-2" />
                      ) : (
                        <Copy className="h-4 w-4 mr-2" />
                      )}
                      {copiedStates.training ? 'Copied!' : 'Copy'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => downloadCode(generatedCode.training_code, 'train.py')}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
                <div className="rounded-lg overflow-hidden border">
                  <SyntaxHighlighter
                    language="python"
                    style={oneDark}
                    customStyle={{
                      margin: 0,
                      fontSize: '14px',
                      maxHeight: '500px',
                      overflow: 'auto'
                    }}
                  >
                    {generatedCode.training_code}
                  </SyntaxHighlighter>
                </div>
              </TabsContent>

              <TabsContent value="instructions" className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Usage Instructions</h3>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => copyToClipboard(generatedCode.usage_instructions, 'instructions')}
                  >
                    {copiedStates.instructions ? (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    ) : (
                      <Copy className="h-4 w-4 mr-2" />
                    )}
                    {copiedStates.instructions ? 'Copied!' : 'Copy'}
                  </Button>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg">
                  <div className="prose prose-sm max-w-none">
                    <pre className="whitespace-pre-wrap text-sm">
                      {generatedCode.usage_instructions}
                    </pre>
                  </div>
                </div>
              </TabsContent>
            </Tabs>

            {/* Download All Button */}
            <div className="flex justify-center pt-4">
              <Button 
                size="lg"
                onClick={() => {
                  const combinedCode = `# CNN Model\n# Generated by CNN Architecture Visualizer\n\n${generatedCode.model_code}\n\n# Training Script\n\n${generatedCode.training_code}\n\n# Usage Instructions\n\n${generatedCode.usage_instructions}`
                  downloadCode(combinedCode, 'cnn_complete.py')
                }}
                className="w-full max-w-md"
              >
                <Download className="mr-2 h-4 w-4" />
                Download Complete Package
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}