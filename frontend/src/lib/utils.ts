import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export interface CNNInputs {
  num_images: number
  image_width: number
  image_height: number
  image_channels: number
  num_classes: number
}

export interface CNNLayer {
  type: string
  name: string
  input_channels?: number
  output_channels?: number
  kernel_size?: number
  stride?: number
  padding?: number
  input_shape?: number[]
  output_shape?: number[]
  activation?: string
  input_size?: number
  output_size?: number
  dropout?: number
}

export interface CNNArchitecture {
  input_shape: number[]
  num_classes: number
  complexity: string
  layers: CNNLayer[]
  total_parameters: number
  estimated_memory_mb: number
  metadata: {
    num_images: number
    image_dimensions: string
    conv_layers: number
    fc_layers: number
    final_feature_size: number
  }
}

export interface GeneratedCode {
  success: boolean
  model_code: string
  training_code: string
  architecture_summary: {
    input_shape: number[]
    num_classes: number
    total_parameters: number
    complexity: string
    estimated_memory_mb: number
  }
  usage_instructions: string
}