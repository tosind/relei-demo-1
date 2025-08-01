import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

interface SortableItemProps {
  id: string;
  children: React.ReactNode;
  title: string;
}

export function SortableItem({ id, children, title }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg border border-gray-200 overflow-hidden transition-all duration-200 ${
        isDragging ? "shadow-lg opacity-90 rotate-1 scale-105" : "shadow-sm hover:shadow-md"
      }`}
    >
      <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-800">{title}</h3>
        <div
          className="flex items-center gap-2 cursor-grab active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <span className="text-xs text-gray-500">Drag to reorder</span>
          <GripVertical className="h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors" />
        </div>
      </div>
      <div className="relative">
        {children}
      </div>
    </div>
  );
}