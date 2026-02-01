import { Leaf, Sun, Droplets, Thermometer, TrendingUp, Clock } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface CareData {
  careLevel: string;
  sunlight: string;
  watering: string;
  fertilizing: string;
  humidity?: string;
  growthRate?: string;
  lifespan?: string;
}

interface AccordionCareProps {
  care: CareData;
}

interface CareRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const CareRow = ({ icon, label, value }: CareRowProps) => (
  <div className="flex items-center gap-3">
    <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div className="flex-1 flex justify-between items-center">
      <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</span>
      <span className="text-sm font-medium text-foreground">{value}</span>
    </div>
  </div>
);

const AccordionCare = ({ care }: AccordionCareProps) => {
  return (
    <AccordionItem value="care" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Panduan Perawatan</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 space-y-2.5">
          <CareRow 
            icon={<Leaf className="w-4 h-4 text-primary" />}
            label="Tingkat Kesulitan"
            value={care.careLevel}
          />
          <CareRow 
            icon={<Sun className="w-4 h-4 text-primary" />}
            label="Cahaya"
            value={care.sunlight}
          />
          <CareRow 
            icon={<Droplets className="w-4 h-4 text-primary" />}
            label="Penyiraman"
            value={care.watering}
          />
          {care.humidity && (
            <CareRow 
              icon={<Thermometer className="w-4 h-4 text-primary" />}
              label="Kelembaban"
              value={care.humidity}
            />
          )}
          <CareRow 
            icon={<Thermometer className="w-4 h-4 text-primary" />}
            label="Pemupukan"
            value={care.fertilizing}
          />
          {care.growthRate && (
            <CareRow 
              icon={<TrendingUp className="w-4 h-4 text-primary" />}
              label="Kecepatan Tumbuh"
              value={care.growthRate}
            />
          )}
          {care.lifespan && (
            <CareRow 
              icon={<Clock className="w-4 h-4 text-primary" />}
              label="Masa Hidup"
              value={care.lifespan}
            />
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionCare;
