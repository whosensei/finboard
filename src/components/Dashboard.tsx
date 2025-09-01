import React from 'react';
import { Plus, Settings } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { RootState } from '../store';
import { reorderWidgets } from '../store/dashboardSlice';
import { Widget } from '../types';
import { Button } from './ui/Button';
import { TableWidget } from './widgets/TableWidget';
import { CardWidget } from './widgets/CardWidget';
import { ChartWidget } from './widgets/ChartWidget';

interface SortableWidgetProps {
  widget: Widget;
  children: React.ReactNode;
}

const SortableWidget: React.FC<SortableWidgetProps> = ({ widget, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="cursor-move"
    >
      {children}
    </div>
  );
};

interface DashboardProps {
  onAddWidget: () => void;
  onOpenSettings: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onAddWidget, onOpenSettings }) => {
  const dispatch = useDispatch();
  const { widgets, isLoading } = useSelector((state: RootState) => state.dashboard);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (active.id !== over?.id) {
      const oldIndex = widgets.findIndex((widget) => widget.id === active.id);
      const newIndex = widgets.findIndex((widget) => widget.id === over?.id);
      
      const reorderedWidgets = arrayMove(widgets, oldIndex, newIndex);
      dispatch(reorderWidgets(reorderedWidgets));
    }
  };

  const renderWidget = (widget: Widget) => {
    const widgetContent = (() => {
      switch (widget.type) {
        case 'table':
          return <TableWidget widget={widget} />;
        case 'card':
          return <CardWidget widget={widget} />;
        case 'chart':
          return <ChartWidget widget={widget} />;
        default:
          return <div>Unknown widget type</div>;
      }
    })();

    return (
      <SortableWidget key={widget.id} widget={widget}>
        {widgetContent}
      </SortableWidget>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">FinBoard</h1>
            <p className="text-sm text-gray-600">Customizable Finance Dashboard</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={onOpenSettings}
              className="flex items-center space-x-2"
            >
              <Settings className="w-4 h-4" />
              <span>Settings</span>
            </Button>
            
            <Button
              onClick={onAddWidget}
              className="flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Add Widget</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        {widgets.length === 0 ? (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Plus className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No widgets yet
              </h3>
              <p className="text-gray-600 mb-6">
                Get started by adding your first financial widget to the dashboard.
              </p>
              <Button onClick={onAddWidget} className="flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>Add Your First Widget</span>
              </Button>
            </div>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={widgets.map(w => w.id)} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {widgets.map(renderWidget)}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {isLoading && (
          <div className="text-center py-8">
            <div className="inline-flex items-center px-4 py-2 rounded-md bg-blue-50 text-blue-700">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-600 border-t-transparent mr-2"></div>
              Loading dashboard...
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
