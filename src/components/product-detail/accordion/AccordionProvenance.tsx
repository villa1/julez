import { MapPin, Globe, Leaf, Award } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface ProvenanceData {
  nursery: string;
  experience: string;
  specialization: string;
  originCountry?: string;
  nativeHabitat?: string;
}

interface AccordionProvenanceProps {
  provenance: ProvenanceData;
}

interface ProvenanceRowProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

const ProvenanceRow = ({ icon, label, value }: ProvenanceRowProps) => (
  <div className="flex items-center gap-3">
    <div className="w-8 h-8 bg-primary-foreground/20 rounded-lg flex items-center justify-center shrink-0">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-semibold tracking-wider text-primary-foreground/60 uppercase">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  </div>
);

const AccordionProvenance = ({ provenance }: AccordionProvenanceProps) => {
  return (
    <AccordionItem value="provenance" className="border border-border rounded-xl px-4 bg-forest text-primary-foreground overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold">Asal & Nursery</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 space-y-3">
          <ProvenanceRow 
            icon={<MapPin className="w-4 h-4 text-primary-foreground/80" />}
            label="Nursery"
            value={provenance.nursery}
          />
          
          {provenance.originCountry && (
            <ProvenanceRow 
              icon={<Globe className="w-4 h-4 text-primary-foreground/80" />}
              label="Asal Negara"
              value={provenance.originCountry}
            />
          )}
          
          {provenance.nativeHabitat && (
            <ProvenanceRow 
              icon={<Leaf className="w-4 h-4 text-primary-foreground/80" />}
              label="Habitat Asli"
              value={provenance.nativeHabitat}
            />
          )}
          
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-foreground/20 rounded-lg flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 text-primary-foreground/80" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between">
                <div>
                  <p className="text-[10px] font-semibold tracking-wider text-primary-foreground/60 uppercase">Pengalaman</p>
                  <p className="text-sm font-medium">{provenance.experience}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-semibold tracking-wider text-primary-foreground/60 uppercase">Spesialisasi</p>
                  <p className="text-sm font-medium">{provenance.specialization}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionProvenance;
