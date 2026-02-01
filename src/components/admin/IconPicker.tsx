import { useState } from "react";
import {
  Leaf,
  Palmtree,
  Trees,
  Flower2,
  Shrub,
  TreeDeciduous,
  Sprout,
  Clover,
  TreePine,
  Wheat,
  Carrot,
  Apple,
  Cherry,
  Citrus,
  Grape,
  Nut,
  Bean,
  Salad,
  Vegan,
  type LucideIcon
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Label } from "@/components/ui/label";

// Available icons for categories
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  leaf: Leaf,
  palmtree: Palmtree,
  trees: Trees,
  "flower-2": Flower2,
  shrub: Shrub,
  "tree-deciduous": TreeDeciduous,
  sprout: Sprout,
  clover: Clover,
  "tree-pine": TreePine,
  wheat: Wheat,
  carrot: Carrot,
  apple: Apple,
  cherry: Cherry,
  citrus: Citrus,
  grape: Grape,
  nut: Nut,
  bean: Bean,
  salad: Salad,
  vegan: Vegan,
};

export const ICON_LABELS: Record<string, string> = {
  leaf: "Daun",
  palmtree: "Palem",
  trees: "Pohon",
  "flower-2": "Bunga",
  shrub: "Semak",
  "tree-deciduous": "Pohon Rindang",
  sprout: "Tunas",
  clover: "Semanggi",
  "tree-pine": "Pinus",
  wheat: "Gandum",
  carrot: "Wortel",
  apple: "Apel",
  cherry: "Ceri",
  citrus: "Jeruk",
  grape: "Anggur",
  nut: "Kacang",
  bean: "Buncis",
  salad: "Salad",
  vegan: "Tanaman",
};

interface IconPickerProps {
  value: string;
  onChange: (value: string) => void;
}

export const IconPicker = ({ value, onChange }: IconPickerProps) => {
  const [open, setOpen] = useState(false);
  const SelectedIcon = CATEGORY_ICONS[value] || Leaf;

  return (
    <div className="space-y-2">
      <Label>Ikon Kategori</Label>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            className="w-full justify-start gap-3 h-11"
          >
            <div className="p-1.5 rounded-md bg-primary/10">
              <SelectedIcon className="w-4 h-4 text-primary" />
            </div>
            <span className="flex-1 text-left">
              {ICON_LABELS[value] || "Pilih Ikon"}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-3" align="start">
          <div className="grid grid-cols-5 gap-2">
            {Object.entries(CATEGORY_ICONS).map(([iconName, Icon]) => (
              <button
                key={iconName}
                type="button"
                onClick={() => {
                  onChange(iconName);
                  setOpen(false);
                }}
                className={cn(
                  "p-2.5 rounded-lg transition-colors flex items-center justify-center",
                  value === iconName
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                )}
                title={ICON_LABELS[iconName]}
              >
                <Icon className="w-5 h-5" />
              </button>
            ))}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

// Helper to get icon component by name
export const getIconByName = (name: string): LucideIcon => {
  return CATEGORY_ICONS[name] || Leaf;
};
