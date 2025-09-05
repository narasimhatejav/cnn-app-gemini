import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { CNNInputs, API_BASE_URL } from '../lib/utils'
import axios from 'axios'
import { Loader2, Zap, Database, Image, Layers, Settings } from 'lucide-react'

interface ArchitectureFormProps {
  onArchitectureGenerated: (architecture: any) => void
  isLoading: boolean
  setIsLoading: (loading: boolean) => void
}

interface FormData {
  num_images: string
  image_width: string
  image_height: string
  image_channels: string
  num_classes: string
}

const examples = [
  {
    name: "CIFAR-10",
    description: "Standard image classification",
    params: { num_images: "50000", image_width: "32", image_height: "32", image_channels: "3", num_classes: "10" }
  },
  {
    name: "MNIST",
    description: "Handwritten digits",
    params: { num_images: "60000", image_width: "28", image_height: "28", image_channels: "1", num_classes: "10" }
  },
  {
    name: "ImageNet",
    description: "Large-scale classification",
    params: { num_images: "1000000", image_width: "224", image_height: "224", image_channels: "3", num_classes: "1000" }
  },
  {
    name: "Custom Small",
    description: "Small custom dataset",
    params: { num_images: "1000", image_width: "64", image_height: "64", image_channels: "3", num_classes: "5" }
  }
]

export default function ArchitectureForm({ onArchitectureGenerated, isLoading, setIsLoading }: ArchitectureFormProps) {
  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    defaultValues: {
      num_images: "10000",
      image_width: "64",
      image_height: "64",
      image_channels: "3",
      num_classes: "10"
    }
  })
  const [apiError, setApiError] = useState<string | null>(null)

  const watchedValues = watch()

  const loadExample = (example: typeof examples[0]) => {
    Object.entries(example.params).forEach(([key, value]) => {
      setValue(key as keyof FormData, value)
    })
  }

  const onSubmit = async (data: FormData) => {
    setIsLoading(true)
    setApiError(null)

    try {
      const payload: CNNInputs = {
        num_images: parseInt(data.num_images),
        image_width: parseInt(data.image_width),
        image_height: parseInt(data.image_height),
        image_channels: parseInt(data.image_channels),
        num_classes: parseInt(data.num_classes)
      }

      const response = await axios.post(`${API_BASE_URL}/generate-architecture`, payload)
      
      console.log('API Response:', response.data)
      
      if (response.data.success) {
        console.log('Architecture data:', response.data.architecture)
        onArchitectureGenerated(response.data.architecture)
      } else {
        console.log('API Error:', response.data.error)
        setApiError(response.data.error || 'Failed to generate architecture')
      }
    } catch (error: any) {
      console.error('Error generating architecture:', error)
      setApiError(
        error.response?.data?.error || 
        error.response?.data?.message || 
        'Failed to connect to the server'
      )
    } finally {
      setIsLoading(false)
    }
  }

  const getChannelDescription = (channels: string) => {
    switch(channels) {
      case '1': return 'Grayscale'
      case '3': return 'RGB'
      case '4': return 'RGBA'
      default: return 'Custom'
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="h-6 w-6" />
          CNN Architecture Generator
        </CardTitle>
        <CardDescription>
          Configure your dataset parameters to generate an optimal CNN architecture
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Quick Examples */}
        <div>
          <Label className="text-base font-medium mb-3 block">Quick Examples</Label>
          <div className="grid grid-cols-2 gap-2">
            {examples.map((example, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => loadExample(example)}
                className="h-auto p-3 flex flex-col items-start space-y-1"
                type="button"
              >
                <span className="font-medium text-left">{example.name}</span>
                <span className="text-xs text-muted-foreground">{example.description}</span>
              </Button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Dataset Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="num_images" className="flex items-center gap-2">
                <Database className="h-4 w-4" />
                Number of Images
              </Label>
              <Input
                id="num_images"
                type="number"
                min="1"
                max="10000000"
                {...register('num_images', { 
                  required: 'Number of images is required',
                  min: { value: 1, message: 'Must be at least 1' },
                  max: { value: 10000000, message: 'Too many images (max: 10M)' }
                })}
                placeholder="e.g., 10000"
              />
              {errors.num_images && (
                <p className="text-sm text-destructive">{errors.num_images.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="num_classes" className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Number of Classes
              </Label>
              <Input
                id="num_classes"
                type="number"
                min="2"
                max="10000"
                {...register('num_classes', { 
                  required: 'Number of classes is required',
                  min: { value: 2, message: 'Must be at least 2' },
                  max: { value: 10000, message: 'Too many classes (max: 10,000)' }
                })}
                placeholder="e.g., 10"
              />
              {errors.num_classes && (
                <p className="text-sm text-destructive">{errors.num_classes.message}</p>
              )}
            </div>
          </div>

          {/* Image Dimensions */}
          <div>
            <Label className="text-base font-medium mb-3 block flex items-center gap-2">
              <Image className="h-4 w-4" />
              Image Dimensions
            </Label>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="image_width">Width (px)</Label>
                <Input
                  id="image_width"
                  type="number"
                  min="1"
                  max="2048"
                  {...register('image_width', { 
                    required: 'Width is required',
                    min: { value: 1, message: 'Must be at least 1' },
                    max: { value: 2048, message: 'Max width is 2048px' }
                  })}
                  placeholder="64"
                />
                {errors.image_width && (
                  <p className="text-sm text-destructive">{errors.image_width.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_height">Height (px)</Label>
                <Input
                  id="image_height"
                  type="number"
                  min="1"
                  max="2048"
                  {...register('image_height', { 
                    required: 'Height is required',
                    min: { value: 1, message: 'Must be at least 1' },
                    max: { value: 2048, message: 'Max height is 2048px' }
                  })}
                  placeholder="64"
                />
                {errors.image_height && (
                  <p className="text-sm text-destructive">{errors.image_height.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="image_channels">Channels</Label>
                <Input
                  id="image_channels"
                  type="number"
                  min="1"
                  max="4"
                  {...register('image_channels', { 
                    required: 'Channels is required',
                    min: { value: 1, message: 'Must be at least 1' },
                    max: { value: 4, message: 'Max 4 channels' }
                  })}
                  placeholder="3"
                />
                {errors.image_channels && (
                  <p className="text-sm text-destructive">{errors.image_channels.message}</p>
                )}
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              Current: {watchedValues.image_width}×{watchedValues.image_height}×{watchedValues.image_channels} 
              ({getChannelDescription(watchedValues.image_channels)})
            </p>
          </div>

          {/* Error Display */}
          {apiError && (
            <div className="p-4 border border-destructive/50 rounded-md bg-destructive/10">
              <p className="text-sm text-destructive font-medium">Error:</p>
              <p className="text-sm text-destructive">{apiError}</p>
            </div>
          )}

          {/* Generate Button */}
          <Button 
            type="submit" 
            disabled={isLoading} 
            className="w-full h-12"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating Architecture...
              </>
            ) : (
              <>
                <Zap className="mr-2 h-4 w-4" />
                Generate CNN Architecture
              </>
            )}
          </Button>

          {/* Info */}
          <div className="text-sm text-muted-foreground space-y-2">
            <p>• Architecture complexity will be automatically determined based on your inputs</p>
            <p>• Larger datasets and more classes will result in deeper networks</p>
            <p>• Memory usage and parameter count will be estimated</p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}