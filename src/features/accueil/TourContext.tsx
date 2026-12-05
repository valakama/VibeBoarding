"use client";

import { createContext, useContext, useState, useTransition, type ReactNode } from "react";

import { completeTourAction } from "./actions";

type TourContextValue = {
  isOpen: boolean;
  step: number;
  openTour: () => void;
  nextStep: () => void;
  closeTour: () => void;
};

const TourContext = createContext<TourContextValue | null>(null);

export const TOTAL_TOUR_STEPS = 4;

export function TourProvider({
  initialTourCompletedAt,
  children,
}: {
  initialTourCompletedAt: Date | null;
  children: ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(initialTourCompletedAt === null);
  const [step, setStep] = useState(1);
  const [hasCompleted, setHasCompleted] = useState(initialTourCompletedAt !== null);
  const [, startTransition] = useTransition();

  const persistCompletion = () => {
    if (hasCompleted) return;
    setHasCompleted(true);
    startTransition(async () => {
      await completeTourAction();
    });
  };

  const openTour = () => {
    setStep(1);
    setIsOpen(true);
  };

  const closeTour = () => {
    setIsOpen(false);
    persistCompletion();
  };

  const nextStep = () => {
    if (step >= TOTAL_TOUR_STEPS) {
      closeTour();
      return;
    }
    setStep((prev) => prev + 1);
  };

  return (
    <TourContext.Provider value={{ isOpen, step, openTour, nextStep, closeTour }}>
      {children}
    </TourContext.Provider>
  );
}

export function useTour(): TourContextValue {
  const ctx = useContext(TourContext);
  if (!ctx) {
    return {
      isOpen: false,
      step: 1,
      openTour: () => {},
      nextStep: () => {},
      closeTour: () => {},
    };
  }
  return ctx;
}
