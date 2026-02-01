import { AlertTriangle, PawPrint, Baby } from "lucide-react";
import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface SafetyData {
  isToxic?: boolean;
  petSafe?: boolean;
  childSafe?: boolean;
  toxicityDetails?: string;
}

interface AccordionSafetyProps {
  safety: SafetyData;
}

const AccordionSafety = ({ safety }: AccordionSafetyProps) => {
  const hasContent = safety.isToxic !== undefined || safety.petSafe !== undefined || safety.childSafe !== undefined;
  
  if (!hasContent) return null;

  return (
    <AccordionItem value="safety" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Keamanan</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 space-y-3">
          {safety.isToxic !== undefined && (
            <div className="flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${safety.isToxic ? 'bg-destructive/10' : 'bg-green-100'}`}>
                <AlertTriangle className={`w-4 h-4 ${safety.isToxic ? 'text-destructive' : 'text-green-600'}`} />
              </div>
              <div>
                <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">Toksisitas</p>
                <p className={`text-sm font-medium ${safety.isToxic ? 'text-destructive' : 'text-green-600'}`}>
                  {safety.isToxic ? 'Beracun' : 'Tidak Beracun'}
                </p>
              </div>
            </div>
          )}
          
          {safety.toxicityDetails && (
            <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-lg">
              {safety.toxicityDetails}
            </p>
          )}
          
          <div className="flex gap-4">
            {safety.petSafe !== undefined && (
              <div className="flex items-center gap-2">
                <PawPrint className={`w-4 h-4 ${safety.petSafe ? 'text-green-600' : 'text-destructive'}`} />
                <span className={`text-sm ${safety.petSafe ? 'text-green-600' : 'text-destructive'}`}>
                  {safety.petSafe ? 'Aman untuk hewan' : 'Tidak aman untuk hewan'}
                </span>
              </div>
            )}
            {safety.childSafe !== undefined && (
              <div className="flex items-center gap-2">
                <Baby className={`w-4 h-4 ${safety.childSafe ? 'text-green-600' : 'text-destructive'}`} />
                <span className={`text-sm ${safety.childSafe ? 'text-green-600' : 'text-destructive'}`}>
                  {safety.childSafe ? 'Aman untuk anak' : 'Tidak aman untuk anak'}
                </span>
              </div>
            )}
          </div>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionSafety;
