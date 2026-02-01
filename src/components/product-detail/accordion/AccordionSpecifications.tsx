import { Ruler, Package, TrendingUp } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SpecificationsData {
  height?: string;
  width?: string;
  potSize?: string;
  matureSize?: string;
}

interface AccordionSpecificationsProps {
  specifications: SpecificationsData;
}

interface SpecFieldProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  className?: string;
}

const SpecField = ({ icon, label, value, className = "" }: SpecFieldProps) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {icon}
    <div>
      <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
      <p className="text-sm font-medium text-foreground">{value}</p>
    </div>
  </div>
);

const AccordionSpecifications = ({ specifications }: AccordionSpecificationsProps) => {
  const hasContent = specifications.height || specifications.width || specifications.potSize || specifications.matureSize;
  
  if (!hasContent) return null;

  return (
    <AccordionItem value="specifications" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Spesifikasi Fisik</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 grid grid-cols-2 gap-3">
          {specifications.height && (
            <SpecField 
              icon={<Ruler className="w-4 h-4 text-primary" />}
              label="Tinggi"
              value={specifications.height}
            />
          )}
          {specifications.width && (
            <SpecField 
              icon={<Ruler className="w-4 h-4 text-primary rotate-90" />}
              label="Lebar"
              value={specifications.width}
            />
          )}
          {specifications.potSize && (
            <SpecField 
              icon={<Package className="w-4 h-4 text-primary" />}
              label="Ukuran Pot"
              value={specifications.potSize}
            />
          )}
          {specifications.matureSize && (
            <SpecField 
              icon={<TrendingUp className="w-4 h-4 text-primary" />}
              label="Ukuran Dewasa"
              value={specifications.matureSize}
              className="col-span-2"
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionSpecifications;
