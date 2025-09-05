import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { API_BASE_URL } from '../lib/utils';
import axios from 'axios';
import { Loader2, Zap, Database, Image, Layers, Settings } from 'lucide-react';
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
];
export default function ArchitectureForm({ onArchitectureGenerated, isLoading, setIsLoading }) {
    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            num_images: "10000",
            image_width: "64",
            image_height: "64",
            image_channels: "3",
            num_classes: "10"
        }
    });
    const [apiError, setApiError] = useState(null);
    const watchedValues = watch();
    const loadExample = (example) => {
        Object.entries(example.params).forEach(([key, value]) => {
            setValue(key, value);
        });
    };
    const onSubmit = async (data) => {
        setIsLoading(true);
        setApiError(null);
        try {
            const payload = {
                num_images: parseInt(data.num_images),
                image_width: parseInt(data.image_width),
                image_height: parseInt(data.image_height),
                image_channels: parseInt(data.image_channels),
                num_classes: parseInt(data.num_classes)
            };
            const response = await axios.post(`${API_BASE_URL}/generate-architecture`, payload);
            console.log('API Response:', response.data);
            if (response.data.success) {
                console.log('Architecture data:', response.data.architecture);
                onArchitectureGenerated(response.data.architecture);
            }
            else {
                console.log('API Error:', response.data.error);
                setApiError(response.data.error || 'Failed to generate architecture');
            }
        }
        catch (error) {
            console.error('Error generating architecture:', error);
            setApiError(error.response?.data?.error ||
                error.response?.data?.message ||
                'Failed to connect to the server');
        }
        finally {
            setIsLoading(false);
        }
    };
    const getChannelDescription = (channels) => {
        switch (channels) {
            case '1': return 'Grayscale';
            case '3': return 'RGB';
            case '4': return 'RGBA';
            default: return 'Custom';
        }
    };
    return (_jsxs(Card, { className: "w-full max-w-2xl", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx(Settings, { className: "h-6 w-6" }), "CNN Architecture Generator"] }), _jsx(CardDescription, { children: "Configure your dataset parameters to generate an optimal CNN architecture" })] }), _jsxs(CardContent, { className: "space-y-6", children: [_jsxs("div", { children: [_jsx(Label, { className: "text-base font-medium mb-3 block", children: "Quick Examples" }), _jsx("div", { className: "grid grid-cols-2 gap-2", children: examples.map((example, index) => (_jsxs(Button, { variant: "outline", size: "sm", onClick: () => loadExample(example), className: "h-auto p-3 flex flex-col items-start space-y-1", type: "button", children: [_jsx("span", { className: "font-medium text-left", children: example.name }), _jsx("span", { className: "text-xs text-muted-foreground", children: example.description })] }, index))) })] }), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "space-y-6", children: [_jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs(Label, { htmlFor: "num_images", className: "flex items-center gap-2", children: [_jsx(Database, { className: "h-4 w-4" }), "Number of Images"] }), _jsx(Input, { id: "num_images", type: "number", min: "1", max: "10000000", ...register('num_images', {
                                                    required: 'Number of images is required',
                                                    min: { value: 1, message: 'Must be at least 1' },
                                                    max: { value: 10000000, message: 'Too many images (max: 10M)' }
                                                }), placeholder: "e.g., 10000" }), errors.num_images && (_jsx("p", { className: "text-sm text-destructive", children: errors.num_images.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsxs(Label, { htmlFor: "num_classes", className: "flex items-center gap-2", children: [_jsx(Layers, { className: "h-4 w-4" }), "Number of Classes"] }), _jsx(Input, { id: "num_classes", type: "number", min: "2", max: "10000", ...register('num_classes', {
                                                    required: 'Number of classes is required',
                                                    min: { value: 2, message: 'Must be at least 2' },
                                                    max: { value: 10000, message: 'Too many classes (max: 10,000)' }
                                                }), placeholder: "e.g., 10" }), errors.num_classes && (_jsx("p", { className: "text-sm text-destructive", children: errors.num_classes.message }))] })] }), _jsxs("div", { children: [_jsxs(Label, { className: "text-base font-medium mb-3 block flex items-center gap-2", children: [_jsx(Image, { className: "h-4 w-4" }), "Image Dimensions"] }), _jsxs("div", { className: "grid grid-cols-3 gap-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "image_width", children: "Width (px)" }), _jsx(Input, { id: "image_width", type: "number", min: "1", max: "2048", ...register('image_width', {
                                                            required: 'Width is required',
                                                            min: { value: 1, message: 'Must be at least 1' },
                                                            max: { value: 2048, message: 'Max width is 2048px' }
                                                        }), placeholder: "64" }), errors.image_width && (_jsx("p", { className: "text-sm text-destructive", children: errors.image_width.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "image_height", children: "Height (px)" }), _jsx(Input, { id: "image_height", type: "number", min: "1", max: "2048", ...register('image_height', {
                                                            required: 'Height is required',
                                                            min: { value: 1, message: 'Must be at least 1' },
                                                            max: { value: 2048, message: 'Max height is 2048px' }
                                                        }), placeholder: "64" }), errors.image_height && (_jsx("p", { className: "text-sm text-destructive", children: errors.image_height.message }))] }), _jsxs("div", { className: "space-y-2", children: [_jsx(Label, { htmlFor: "image_channels", children: "Channels" }), _jsx(Input, { id: "image_channels", type: "number", min: "1", max: "4", ...register('image_channels', {
                                                            required: 'Channels is required',
                                                            min: { value: 1, message: 'Must be at least 1' },
                                                            max: { value: 4, message: 'Max 4 channels' }
                                                        }), placeholder: "3" }), errors.image_channels && (_jsx("p", { className: "text-sm text-destructive", children: errors.image_channels.message }))] })] }), _jsxs("p", { className: "text-sm text-muted-foreground mt-2", children: ["Current: ", watchedValues.image_width, "\u00D7", watchedValues.image_height, "\u00D7", watchedValues.image_channels, "(", getChannelDescription(watchedValues.image_channels), ")"] })] }), apiError && (_jsxs("div", { className: "p-4 border border-destructive/50 rounded-md bg-destructive/10", children: [_jsx("p", { className: "text-sm text-destructive font-medium", children: "Error:" }), _jsx("p", { className: "text-sm text-destructive", children: apiError })] })), _jsx(Button, { type: "submit", disabled: isLoading, className: "w-full h-12", size: "lg", children: isLoading ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "mr-2 h-4 w-4 animate-spin" }), "Generating Architecture..."] })) : (_jsxs(_Fragment, { children: [_jsx(Zap, { className: "mr-2 h-4 w-4" }), "Generate CNN Architecture"] })) }), _jsxs("div", { className: "text-sm text-muted-foreground space-y-2", children: [_jsx("p", { children: "\u2022 Architecture complexity will be automatically determined based on your inputs" }), _jsx("p", { children: "\u2022 Larger datasets and more classes will result in deeper networks" }), _jsx("p", { children: "\u2022 Memory usage and parameter count will be estimated" })] })] })] })] }));
}
