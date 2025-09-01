import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { X, Settings, RefreshCw } from 'lucide-react';
import { Widget } from '../../types';
import { removeWidget, updateWidget } from '../../store/dashboardSlice';
import { Button } from '../ui/Button';
import { LoadingOverlay } from '../ui/Loading';
import { cn } from '../../utils';
import { WidgetConfig } from './WidgetConfig';

interface WidgetWrapperProps {
  widget: Widget;
  children: React.ReactNode;
  isLoading?: boolean;
  error?: string | null;
  onRefresh?: () => void;
}

export const WidgetWrapper: React.FC<WidgetWrapperProps> = ({
  widget,
  children,
  isLoading = false,
  error = null,
  onRefresh,
}) => {
  const dispatch = useDispatch();
  const [showConfig, setShowConfig] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this widget?')) {
      dispatch(removeWidget(widget.id));
    }
  };

  const handleRefresh = async () => {
    if (onRefresh) {
      setIsRefreshing(true);
      try {
        await onRefresh();
      } finally {
        setIsRefreshing(false);
      }
    }
  };

  const handleConfigSave = (updatedWidget: Partial<Widget>) => {
    dispatch(updateWidget({ id: widget.id, ...updatedWidget }));
    setShowConfig(false);
  };

  return (
    <div className="relative bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
      {/* Widget Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-gray-900 truncate">
            {widget.title}
          </h3>
          {widget.description && (
            <p className="text-xs text-gray-500 truncate">
              {widget.description}
            </p>
          )}
        </div>
        
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="p-1"
          >
            <RefreshCw className={cn('w-4 h-4', isRefreshing && 'animate-spin')} />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowConfig(true)}
            className="p-1"
          >
            <Settings className="w-4 h-4" />
          </Button>
          
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="p-1 text-red-600 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Widget Content */}
      <div className="relative">
        {isLoading && <LoadingOverlay />}
        
        {error ? (
          <div className="p-4 text-center">
            <div className="text-red-600 text-sm">
              <p className="font-medium">Error loading data</p>
              <p className="mt-1">{error}</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              className="mt-2"
            >
              Retry
            </Button>
          </div>
        ) : (
          <div className="p-4">
            {children}
          </div>
        )}
      </div>

      {/* Last Updated */}
      {widget.lastUpdated && (
        <div className="px-3 py-2 border-t border-gray-100 text-xs text-gray-500">
          Last updated: {new Date(widget.lastUpdated).toLocaleTimeString()}
        </div>
      )}

      {/* Configuration Modal */}
      {showConfig && (
        <WidgetConfig
          widget={widget}
          onSave={handleConfigSave}
          onClose={() => setShowConfig(false)}
        />
      )}
    </div>
  );
};
