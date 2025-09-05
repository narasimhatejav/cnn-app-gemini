import React, { useState } from 'react'
import ArchitectureForm from './components/ArchitectureForm'
import ArchitectureVisualizer from './components/ArchitectureVisualizer'
import CodeGenerator from './components/CodeGenerator'
import { CNNArchitecture } from './lib/utils'
import { Brain, Github, ExternalLink } from 'lucide-react'

class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean; error?: Error}> {
  constructor(props: {children: React.ReactNode}) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h3 className="text-red-800 font-medium">Something went wrong</h3>
          <p className="text-red-600 text-sm mt-1">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
        </div>
      )
    }

    return this.props.children
  }
}

function App() {
  const [architecture, setArchitecture] = useState<CNNArchitecture | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleArchitectureGenerated = (newArchitecture: CNNArchitecture) => {
    setArchitecture(newArchitecture)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-2 rounded-lg">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                  CNN Architecture Visualizer
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Generate and visualize CNN architectures with AI-powered PyTorch code
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <a
                href="https://github.com/anthropics/claude-code"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
              >
                <Github className="h-4 w-4" />
                <span className="hidden sm:inline">View Source</span>
              </a>
              <a
                href="https://pytorch.org/docs/stable/index.html"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">PyTorch Docs</span>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Introduction */}
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Design Your CNN Architecture
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
              Enter your dataset specifications and instantly generate optimized CNN architectures. 
              Visualize the network structure and get production-ready PyTorch code powered by AI.
            </p>
          </div>

          {/* Architecture Generation Form */}
          <div className="flex justify-center">
            <ArchitectureForm
              onArchitectureGenerated={handleArchitectureGenerated}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </div>

          {/* Architecture Visualization and Code Generation */}
          {(architecture || isLoading) && (
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Architecture Visualization */}
              <div className="space-y-6">
                <ErrorBoundary>
                  <ArchitectureVisualizer architecture={architecture} />
                </ErrorBoundary>
              </div>
              
              {/* Code Generation */}
              <div className="space-y-6">
                <ErrorBoundary>
                  <CodeGenerator architecture={architecture} />
                </ErrorBoundary>
              </div>
            </div>
          )}

          {/* Features Section */}
          <div className="mt-16">
            <h3 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-8">
              Key Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="bg-blue-100 dark:bg-blue-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Brain className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Intelligent Architecture Generation
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Automatically generates optimal CNN architectures based on your dataset size, 
                  image dimensions, and number of classes.
                </p>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="bg-green-100 dark:bg-green-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <ExternalLink className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  Interactive Visualization
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Visualize your CNN architecture with detailed layer information, 
                  parameter counts, and memory estimates.
                </p>
              </div>
              
              <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <div className="bg-purple-100 dark:bg-purple-900 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Github className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  AI-Powered Code Generation
                </h4>
                <p className="text-gray-600 dark:text-gray-400">
                  Generate complete, production-ready PyTorch code including model definition, 
                  training loops, and data handling using Google Gemini AI.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600 dark:text-gray-400">
            <p className="mb-2">
              Built with React, TypeScript, Flask, and powered by Google Gemini AI
            </p>
            <p className="text-sm">
              © 2024 CNN Architecture Visualizer. Open source and available on GitHub.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App