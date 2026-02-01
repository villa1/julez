import { Accordion } from "@/components/ui/accordion";
import {
  AccordionDescription,
  AccordionIdentity,
  AccordionCare,
  AccordionSpecifications,
  AccordionSafety,
  AccordionShipping,
  AccordionProvenance,
} from "./accordion";

interface ProductDetailsAccordionProps {
  description?: string;
  identity: {
    commonName: string;
    latinName: string;
    variety: string;
    species: string;
    localName?: string;
    sku?: string;
  };
  care: {
    careLevel: string;
    sunlight: string;
    watering: string;
    fertilizing: string;
    humidity?: string;
    growthRate?: string;
    lifespan?: string;
  };
  provenance: {
    nursery: string;
    experience: string;
    specialization: string;
    originCountry?: string;
    nativeHabitat?: string;
  };
  specifications?: {
    height?: string;
    width?: string;
    potSize?: string;
    matureSize?: string;
  };
  shipping?: {
    risk?: string;
    isFragile?: boolean;
    requiresHeatPack?: boolean;
  };
  safety?: {
    isToxic?: boolean;
    petSafe?: boolean;
    childSafe?: boolean;
    toxicityDetails?: string;
  };
}

const ProductDetailsAccordion = ({
  description,
  identity,
  care,
  provenance,
  specifications,
  shipping,
  safety,
}: ProductDetailsAccordionProps) => {
  return (
    <Accordion type="multiple" defaultValue={["description"]} className="space-y-2">
      {description && <AccordionDescription description={description} />}
      <AccordionIdentity identity={identity} />
      <AccordionCare care={care} />
      {specifications && <AccordionSpecifications specifications={specifications} />}
      {safety && <AccordionSafety safety={safety} />}
      {shipping && <AccordionShipping shipping={shipping} />}
      <AccordionProvenance provenance={provenance} />
    </Accordion>
  );
};

export default ProductDetailsAccordion;
