import { jsx as _jsx } from "react/jsx-runtime";
import * as React from "react";
import { cn } from "../../lib/utils";
const Tabs = React.forwardRef(({ className, value, onValueChange, defaultValue, children, ...props }, ref) => {
    const [activeTab, setActiveTab] = React.useState(value || defaultValue || "");
    React.useEffect(() => {
        if (value !== undefined) {
            setActiveTab(value);
        }
    }, [value]);
    const handleTabChange = (newValue) => {
        if (onValueChange) {
            onValueChange(newValue);
        }
        else {
            setActiveTab(newValue);
        }
    };
    return (_jsx("div", { ref: ref, className: cn("", className), "data-value": activeTab, ...props, children: React.Children.map(children, child => React.isValidElement(child)
            ? React.cloneElement(child, { activeTab, onTabChange: handleTabChange })
            : child) }));
});
Tabs.displayName = "Tabs";
const TabsList = React.forwardRef(({ className, children, activeTab, onTabChange, ...props }, ref) => (_jsx("div", { ref: ref, className: cn("inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground", className), ...props, children: React.Children.map(children, child => React.isValidElement(child)
        ? React.cloneElement(child, { activeTab, onTabChange })
        : child) })));
TabsList.displayName = "TabsList";
const TabsTrigger = React.forwardRef(({ className, value, activeTab, onTabChange, ...props }, ref) => (_jsx("button", { ref: ref, className: cn("inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50", activeTab === value ? "bg-background text-foreground shadow-sm" : "", className), onClick: () => onTabChange?.(value), ...props })));
TabsTrigger.displayName = "TabsTrigger";
const TabsContent = React.forwardRef(({ className, value, activeTab, ...props }, ref) => (_jsx("div", { ref: ref, className: cn("mt-2 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", activeTab !== value && "hidden", className), ...props })));
TabsContent.displayName = "TabsContent";
export { Tabs, TabsList, TabsTrigger, TabsContent };
