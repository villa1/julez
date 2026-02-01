import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface IdentityData {
  commonName: string;
  latinName: string;
  variety: string;
  species: string;
  localName?: string;
  sku?: string;
}

interface AccordionIdentityProps {
  identity: IdentityData;
}

const IdentityField = ({ label, value, isItalic = false }: { label: string; value: string; isItalic?: boolean }) => (
  <div className="space-y-0.5">
    <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">{label}</p>
    <p className={`text-sm font-medium text-foreground ${isItalic ? 'italic' : ''}`}>{value}</p>
  </div>
);

const AccordionIdentity = ({ identity }: AccordionIdentityProps) => {
  return (
    <AccordionItem value="identity" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Identitas Tanaman</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200 grid grid-cols-2 gap-3">
          <IdentityField label="Nama Umum" value={identity.commonName} />
          <IdentityField label="Nama Latin" value={identity.latinName} isItalic />
          {identity.localName && (
            <IdentityField label="Nama Lokal" value={identity.localName} />
          )}
          <IdentityField label="Varietas" value={identity.variety} />
          <IdentityField label="Spesies" value={identity.species} />
          {identity.sku && (
            <div className="space-y-0.5">
              <p className="text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">SKU</p>
              <p className="text-sm font-medium text-foreground font-mono">{identity.sku}</p>
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionIdentity;
