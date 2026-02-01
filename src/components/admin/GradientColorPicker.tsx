import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { gradientPresets } from '@/hooks/useWatermarkSettings';
import { Check, ArrowRight, ArrowDown, ArrowDownRight, Circle } from 'lucide-react';

type GradientDirection = 'horizontal' | 'vertical' | 'diagonal' | 'radial';

interface GradientColorPickerProps {
  color1: string;
  color2: string;
  direction: GradientDirection;
  onColor1Change: (color: string) => void;
  onColor2Change: (color: string) => void;
  onDirectionChange: (direction: GradientDirection) => void;
}

const directionLabels: Record<GradientDirection, { label: string; icon: React.ReactNode }> = {
  'horizontal': { label: 'Horizontal', icon: <ArrowRight className="w-4 h-4" /> },
  'vertical': { label: 'Vertikal', icon: <ArrowDown className="w-4 h-4" /> },
  'diagonal': { label: 'Diagonal', icon: <ArrowDownRight className="w-4 h-4" /> },
  'radial': { label: 'Radial', icon: <Circle className="w-4 h-4" /> },
};

const GradientColorPicker = ({
  color1,
  color2,
  direction,
  onColor1Change,
  onColor2Change,
  onDirectionChange,
}: GradientColorPickerProps) => {
  const getGradientStyle = (c1: string, c2: string, dir: GradientDirection) => {
    switch (dir) {
      case 'horizontal':
        return `linear-gradient(90deg, ${c1}, ${c2})`;
      case 'vertical':
        return `linear-gradient(180deg, ${c1}, ${c2})`;
      case 'diagonal':
        return `linear-gradient(135deg, ${c1}, ${c2})`;
      case 'radial':
        return `radial-gradient(circle, ${c1}, ${c2})`;
      default:
        return `linear-gradient(90deg, ${c1}, ${c2})`;
    }
  };

  return (
    <div className="space-y-4">
      {/* Gradient Presets */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Preset Gradien</Label>
        <div className="grid grid-cols-4 gap-2">
          {gradientPresets.map((preset) => {
            const isSelected = color1 === preset.color1 && color2 === preset.color2 && direction === preset.direction;
            return (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  onColor1Change(preset.color1);
                  onColor2Change(preset.color2);
                  onDirectionChange(preset.direction);
                }}
                className={`relative h-10 rounded-lg border-2 transition-all hover:scale-105 ${
                  isSelected
                    ? 'border-primary ring-2 ring-primary/30'
                    : 'border-border hover:border-primary/50'
                }`}
                style={{ background: getGradientStyle(preset.color1, preset.color2, preset.direction) }}
                title={preset.name}
              >
                {isSelected && (
                  <Check className="absolute inset-0 m-auto w-4 h-4 text-white drop-shadow-md" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Gradient Preview */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Pratinjau Gradien</Label>
        <div
          className="h-16 rounded-lg border shadow-inner"
          style={{ background: getGradientStyle(color1, color2, direction) }}
        />
      </div>

      {/* Color Inputs */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label className="text-sm">Warna Awal</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={color1}
              onChange={(e) => onColor1Change(e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              value={color1}
              onChange={(e) => onColor1Change(e.target.value)}
              placeholder="#3B82F6"
              className="flex-1 font-mono text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-sm">Warna Akhir</Label>
          <div className="flex items-center gap-2">
            <Input
              type="color"
              value={color2}
              onChange={(e) => onColor2Change(e.target.value)}
              className="w-12 h-10 p-1 cursor-pointer"
            />
            <Input
              value={color2}
              onChange={(e) => onColor2Change(e.target.value)}
              placeholder="#EC4899"
              className="flex-1 font-mono text-sm"
            />
          </div>
        </div>
      </div>

      {/* Direction Selection */}
      <div className="space-y-2">
        <Label className="text-sm text-muted-foreground">Arah Gradien</Label>
        <RadioGroup
          value={direction}
          onValueChange={(value) => onDirectionChange(value as GradientDirection)}
          className="grid grid-cols-4 gap-2"
        >
          {(Object.entries(directionLabels) as [GradientDirection, { label: string; icon: React.ReactNode }][]).map(
            ([value, { label, icon }]) => (
              <div key={value} className="relative">
                <RadioGroupItem value={value} id={`dir-${value}`} className="peer sr-only" />
                <Label
                  htmlFor={`dir-${value}`}
                  className="flex flex-col items-center justify-center rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 cursor-pointer transition-all"
                >
                  {icon}
                  <span className="text-xs mt-1">{label}</span>
                </Label>
              </div>
            )
          )}
        </RadioGroup>
      </div>
    </div>
  );
};

export default GradientColorPicker;
