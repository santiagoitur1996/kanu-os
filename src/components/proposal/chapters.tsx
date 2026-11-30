"use client";

import { BeforeAfterSection } from "./before-after";
import { BenefitsSection } from "./benefits";
import { ClosingSection, DemosSection } from "./closing";
import { EcosystemSection } from "./ecosystem";
import { ProposalHero } from "./hero";
import { InvestmentSection } from "./investment";
import { JourneySection } from "./journey";
import { RoadmapSection } from "./roadmap";
import { RoiSection } from "./roi-simulator";
import { SituationSection } from "./situation";

export type Chapter = { id: string; title: string; render: (ctx: { next?: () => void }) => React.ReactNode };

export const chapters: Chapter[] = [
  { id: "portada", title: "Portada", render: ({ next }) => <ProposalHero onExplore={next} /> },
  { id: "situacion", title: "Situación actual", render: () => <SituationSection /> },
  { id: "solucion", title: "Nuestra solución", render: () => <EcosystemSection /> },
  { id: "antes-despues", title: "Antes y después", render: () => <BeforeAfterSection /> },
  { id: "familias", title: "Experiencia de las familias", render: () => <JourneySection /> },
  { id: "beneficios", title: "Beneficios", render: () => <BenefitsSection /> },
  { id: "roadmap", title: "Roadmap", render: () => <RoadmapSection /> },
  { id: "inversion", title: "Inversión", render: () => <InvestmentSection /> },
  { id: "roi", title: "Retorno de inversión", render: () => <RoiSection /> },
  { id: "demos", title: "Demostraciones", render: () => <DemosSection /> },
  { id: "siguiente-paso", title: "Siguiente paso", render: () => <ClosingSection /> },
];
