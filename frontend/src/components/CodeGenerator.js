import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { API_BASE_URL } from '../lib/utils';
import axios from 'axios';
import { Code2, Download, Copy, Loader2, CheckCircle, AlertCircle, FileText, Zap, PlayCircle, Settings } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
export default function CodeGenerator({ architecture }) {
    const [generatedCode, setGeneratedCode] = useState(null);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState(null);
    const [copiedStates, setCopiedStates] = useState({});
    // Reset generated code when architecture changes
    useEffect(() => {
        if (architecture) {
            setGeneratedCode(null);
            setError(null);
        }
    }, [architecture]);
    const generateCode = async () => {
        if (!architecture)
            return;
        setIsGenerating(true);
        setError(null);
        try {
            const response = await axios.post(`${API_BASE_URL}/generate-code`, {
                architecture
            });
            if (response.data.success) {
                setGeneratedCode(response.data);
            }
            else {
                setError(response.data.error || 'Failed to generate code');
            }
        }
        catch (error) {
            console.error('Error generating code:', error);
            setError(error.response?.data?.error ||
                error.response?.data?.message ||
                'Failed to connect to the server');
        }
        finally {
            setIsGenerating(false);
        }
    };
    const copyToClipboard = async (text, key) => {
        try {
            await navigator.clipboard.writeText(text);
            setCopiedStates(prev => ({ ...prev, [key]: true }));
            setTimeout(() => {
                setCopiedStates(prev => ({ ...prev, [key]: false }));
            }, 2000);
        }
        catch (error) {
            console.error('Failed to copy to clipboard:', error);
        }
    };
    const downloadCode = (code, filename) => {
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
    if (!architecture) {
        return (_jsxs(Card, { className: "w-full", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx(Code2, { className: "h-6 w-6" }), "PyTorch Code Generator"] }), _jsx(CardDescription, { children: "Generate an architecture first to create PyTorch code" })] }), _jsx(CardContent, { children: _jsx("div", { className: "flex items-center justify-center h-32 text-muted-foreground", children: _jsxs("div", { className: "text-center", children: [_jsx(Code2, { className: "h-8 w-8 mx-auto mb-2 opacity-50" }), _jsx("p", { children: "No architecture available" })] }) }) })] }));
    }
    return (_jsxs(Card, { className: "w-full", children: [_jsxs(CardHeader, { children: [_jsxs(CardTitle, { className: "flex items-center gap-2", children: [_jsx(Code2, { className: "h-6 w-6" }), "PyTorch Code Generator"] }), _jsxs(CardDescription, { className: "flex items-center gap-2", children: ["Generate production-ready PyTorch code using Gemini AI", _jsxs(Badge, { variant: "secondary", className: "ml-2", children: [_jsx(Zap, { className: "h-3 w-3 mr-1" }), "AI-Powered"] })] })] }), _jsxs(CardContent, { className: "space-y-6", children: [!generatedCode && !isGenerating && (_jsxs("div", { className: "text-center space-y-4", children: [_jsxs("div", { className: "bg-muted/50 p-6 rounded-lg", children: [_jsx("h3", { className: "font-medium mb-2", children: "Ready to Generate Code" }), _jsx("p", { className: "text-sm text-muted-foreground mb-4", children: "This will create a complete PyTorch implementation including:" }), _jsxs("ul", { className: "text-sm text-left space-y-1 mb-4", children: [_jsxs("li", { className: "flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500" }), "Complete CNN model class"] }), _jsxs("li", { className: "flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500" }), "Training and evaluation loops"] }), _jsxs("li", { className: "flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500" }), "Data loading and preprocessing"] }), _jsxs("li", { className: "flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500" }), "Model checkpointing and logging"] }), _jsxs("li", { className: "flex items-center gap-2", children: [_jsx(CheckCircle, { className: "h-4 w-4 text-green-500" }), "Usage instructions and best practices"] })] })] }), _jsxs(Button, { onClick: generateCode, size: "lg", className: "w-full max-w-md", children: [_jsx(PlayCircle, { className: "mr-2 h-4 w-4" }), "Generate PyTorch Code"] })] })), isGenerating && (_jsx("div", { className: "text-center space-y-4", children: _jsxs("div", { className: "bg-muted/50 p-6 rounded-lg", children: [_jsx(Loader2, { className: "h-8 w-8 animate-spin mx-auto mb-4 text-primary" }), _jsx("h3", { className: "font-medium mb-2", children: "Generating Code..." }), _jsx("p", { className: "text-sm text-muted-foreground", children: "This may take a few moments while our AI creates your custom PyTorch implementation" })] }) })), error && (_jsx("div", { className: "border border-destructive/50 rounded-lg p-4 bg-destructive/10", children: _jsxs("div", { className: "flex items-start space-x-3", children: [_jsx(AlertCircle, { className: "h-5 w-5 text-destructive mt-0.5" }), _jsxs("div", { children: [_jsx("h4", { className: "font-medium text-destructive", children: "Code Generation Failed" }), _jsx("p", { className: "text-sm text-destructive mt-1", children: error }), _jsx(Button, { onClick: generateCode, size: "sm", variant: "outline", className: "mt-3", children: "Try Again" })] })] }) })), generatedCode && (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "bg-muted/50 p-4 rounded-lg", children: [_jsxs("h3", { className: "font-medium mb-3 flex items-center gap-2", children: [_jsx(Settings, { className: "h-4 w-4" }), "Generated Model Summary"] }), _jsxs("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-4 text-sm", children: [_jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Input Shape:" }), _jsx("span", { className: "ml-2 font-medium", children: generatedCode.architecture_summary.input_shape.join('×') })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Classes:" }), _jsx("span", { className: "ml-2 font-medium", children: generatedCode.architecture_summary.num_classes })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Parameters:" }), _jsxs("span", { className: "ml-2 font-medium", children: [(generatedCode.architecture_summary.total_parameters / 1000000).toFixed(1), "M"] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-muted-foreground", children: "Complexity:" }), _jsx("span", { className: "ml-2 font-medium capitalize", children: generatedCode.architecture_summary.complexity })] })] })] }), _jsxs(Tabs, { defaultValue: "model", className: "w-full", children: [_jsxs(TabsList, { className: "grid w-full grid-cols-3", children: [_jsxs(TabsTrigger, { value: "model", className: "flex items-center gap-2", children: [_jsx(Code2, { className: "h-4 w-4" }), "Model Code"] }), _jsxs(TabsTrigger, { value: "training", className: "flex items-center gap-2", children: [_jsx(PlayCircle, { className: "h-4 w-4" }), "Training Script"] }), _jsxs(TabsTrigger, { value: "instructions", className: "flex items-center gap-2", children: [_jsx(FileText, { className: "h-4 w-4" }), "Instructions"] })] }), _jsxs(TabsContent, { value: "model", className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("h3", { className: "font-medium", children: "CNN Model Implementation" }), _jsxs("div", { className: "flex gap-2", children: [_jsxs(Button, { size: "sm", variant: "outline", onClick: () => copyToClipboard(generatedCode.model_code, 'model'), children: [copiedStates.model ? (_jsx(CheckCircle, { className: "h-4 w-4 mr-2" })) : (_jsx(Copy, { className: "h-4 w-4 mr-2" })), copiedStates.model ? 'Copied!' : 'Copy'] }), _jsxs(Button, { size: "sm", onClick: () => downloadCode(generatedCode.model_code, 'cnn_model.py'), children: [_jsx(Download, { className: "h-4 w-4 mr-2" }), "Download"] })] })] }), _jsx("div", { className: "rounded-lg overflow-hidden border", children: _jsx(SyntaxHighlighter, { language: "python", style: oneDark, customStyle: {
                                                        margin: 0,
                                                        fontSize: '14px',
                                                        maxHeight: '500px',
                                                        overflow: 'auto'
                                                    }, children: generatedCode.model_code }) })] }), _jsxs(TabsContent, { value: "training", className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("h3", { className: "font-medium", children: "Training Script" }), _jsxs("div", { className: "flex gap-2", children: [_jsxs(Button, { size: "sm", variant: "outline", onClick: () => copyToClipboard(generatedCode.training_code, 'training'), children: [copiedStates.training ? (_jsx(CheckCircle, { className: "h-4 w-4 mr-2" })) : (_jsx(Copy, { className: "h-4 w-4 mr-2" })), copiedStates.training ? 'Copied!' : 'Copy'] }), _jsxs(Button, { size: "sm", onClick: () => downloadCode(generatedCode.training_code, 'train.py'), children: [_jsx(Download, { className: "h-4 w-4 mr-2" }), "Download"] })] })] }), _jsx("div", { className: "rounded-lg overflow-hidden border", children: _jsx(SyntaxHighlighter, { language: "python", style: oneDark, customStyle: {
                                                        margin: 0,
                                                        fontSize: '14px',
                                                        maxHeight: '500px',
                                                        overflow: 'auto'
                                                    }, children: generatedCode.training_code }) })] }), _jsxs(TabsContent, { value: "instructions", className: "space-y-4", children: [_jsxs("div", { className: "flex justify-between items-center", children: [_jsx("h3", { className: "font-medium", children: "Usage Instructions" }), _jsxs(Button, { size: "sm", variant: "outline", onClick: () => copyToClipboard(generatedCode.usage_instructions, 'instructions'), children: [copiedStates.instructions ? (_jsx(CheckCircle, { className: "h-4 w-4 mr-2" })) : (_jsx(Copy, { className: "h-4 w-4 mr-2" })), copiedStates.instructions ? 'Copied!' : 'Copy'] })] }), _jsx("div", { className: "bg-muted/30 p-4 rounded-lg", children: _jsx("div", { className: "prose prose-sm max-w-none", children: _jsx("pre", { className: "whitespace-pre-wrap text-sm", children: generatedCode.usage_instructions }) }) })] })] }), _jsx("div", { className: "flex justify-center pt-4", children: _jsxs(Button, { size: "lg", onClick: () => {
                                        const combinedCode = `# CNN Model\n# Generated by CNN Architecture Visualizer\n\n${generatedCode.model_code}\n\n# Training Script\n\n${generatedCode.training_code}\n\n# Usage Instructions\n\n${generatedCode.usage_instructions}`;
                                        downloadCode(combinedCode, 'cnn_complete.py');
                                    }, className: "w-full max-w-md", children: [_jsx(Download, { className: "mr-2 h-4 w-4" }), "Download Complete Package"] }) })] }))] })] }));
}
