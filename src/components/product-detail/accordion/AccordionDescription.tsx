import {
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface AccordionDescriptionProps {
  description: string;
}

const AccordionDescription = ({ description }: AccordionDescriptionProps) => {
  return (
    <AccordionItem value="description" className="border border-border rounded-xl px-4 bg-card overflow-hidden">
      <AccordionTrigger className="hover:no-underline py-3">
        <span className="text-sm font-semibold text-foreground">Deskripsi</span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        <div className="animate-in fade-in slide-in-from-top-1 duration-200">
          <p className="text-sm text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
};

export default AccordionDescription;
