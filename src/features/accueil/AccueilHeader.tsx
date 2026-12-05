"use client";

import { Play } from "lucide-react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/vb/page-header";

import { useTour } from "./TourContext";
import type { AccueilHeaderViewModel } from "./model";

const DEFAULT_HEADER: AccueilHeaderViewModel = {
  eyebrow: null,
  title: "Bonjour",
  subtitle: "Ton espace d'accueil VibeBoarding",
};

export function AccueilHeader({ header = DEFAULT_HEADER }: { header?: AccueilHeaderViewModel }) {
  const { openTour } = useTour();

  return (
    <PageHeader
      eyebrow={header.eyebrow}
      title={header.title}
      subtitle={header.subtitle || undefined}
      actions={
        <Button
          type="button"
          variant="outline"
          onClick={openTour}
          className="h-11 rounded-full bg-card px-4 font-semibold"
        >
          <Play className="size-4" aria-hidden="true" />
          Revoir la visite guidée
        </Button>
      }
    />
  );
}
