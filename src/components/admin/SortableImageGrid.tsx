import { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button } from '@/components/ui/button';
import {
  Star,
  Trash2,
  ZoomIn,
  GripVertical,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { PlantImage } from './PlantImageGallery';

interface SortableImageGridProps {
  images: PlantImage[];
  onReorder: (images: PlantImage[]) => void;
  onSetPrimary: (imageId: string) => void;
  onDelete: (imageId: string, imageUrl: string) => void;
  onPreview: (imageUrl: string) => void;
  disabled?: boolean;
}

interface SortableImageItemProps {
  image: PlantImage;
  onSetPrimary: (imageId: string) => void;
  onDelete: (imageId: string, imageUrl: string) => void;
  onPreview: (imageUrl: string) => void;
  disabled?: boolean;
}

const SortableImageItem = ({
  image,
  onSetPrimary,
  onDelete,
  onPreview,
  disabled,
}: SortableImageItemProps) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: image.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "relative group aspect-square rounded-lg overflow-hidden border bg-muted",
        isDragging ? "opacity-50 ring-2 ring-primary z-50" : "border-border",
        !disabled && "cursor-grab active:cursor-grabbing"
      )}
    >
      {/* Drag handle */}
      {!disabled && (
        <div
          {...attributes}
          {...listeners}
          className="absolute top-1 right-1 z-10 bg-black/50 text-white rounded p-1 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4" />
        </div>
      )}

      <img
        src={image.image_url}
        alt={`Image ${image.sort_order + 1}`}
        className="w-full h-full object-cover transition-transform group-hover:scale-105"
        draggable={false}
      />
      
      {/* Primary badge */}
      {image.is_primary && (
        <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded flex items-center gap-1 z-10">
          <Star className="w-3 h-3 fill-current" />
          Utama
        </div>
      )}

      {/* Sort order indicator */}
      <div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded z-10">
        #{image.sort_order + 1}
      </div>

      {/* Hover overlay with actions */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 z-5">
        <Button
          type="button"
          variant="secondary"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            onPreview(image.image_url);
          }}
        >
          <ZoomIn className="w-4 h-4" />
        </Button>
        {!image.is_primary && (
          <Button
            type="button"
            variant="secondary"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onSetPrimary(image.id);
            }}
            title="Jadikan foto utama"
          >
            <Star className="w-4 h-4" />
          </Button>
        )}
        <Button
          type="button"
          variant="destructive"
          size="icon"
          className="h-8 w-8"
          onClick={(e) => {
            e.stopPropagation();
            onDelete(image.id, image.image_url);
          }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

// Static overlay for dragging
const ImageOverlay = ({ image }: { image: PlantImage }) => (
  <div className="aspect-square rounded-lg overflow-hidden border-2 border-primary bg-muted shadow-lg">
    <img
      src={image.image_url}
      alt="Dragging"
      className="w-full h-full object-cover"
    />
    {image.is_primary && (
      <div className="absolute top-1 left-1 bg-primary text-primary-foreground text-xs px-1.5 py-0.5 rounded flex items-center gap-1">
        <Star className="w-3 h-3 fill-current" />
        Utama
      </div>
    )}
  </div>
);

const SortableImageGrid = ({
  images,
  onReorder,
  onSetPrimary,
  onDelete,
  onPreview,
  disabled = false,
}: SortableImageGridProps) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = images.findIndex((img) => img.id === active.id);
      const newIndex = images.findIndex((img) => img.id === over.id);

      const reordered = arrayMove(images, oldIndex, newIndex);
      
      // Update sort_order for all items
      const updated = reordered.map((img, index) => ({
        ...img,
        sort_order: index,
      }));

      onReorder(updated);
    }
  };

  const activeImage = activeId ? images.find((img) => img.id === activeId) : null;

  if (images.length === 0) {
    return null;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={images.map((img) => img.id)} strategy={rectSortingStrategy}>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-2">
          {images.map((image) => (
            <SortableImageItem
              key={image.id}
              image={image}
              onSetPrimary={onSetPrimary}
              onDelete={onDelete}
              onPreview={onPreview}
              disabled={disabled}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeImage ? <ImageOverlay image={activeImage} /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default SortableImageGrid;
