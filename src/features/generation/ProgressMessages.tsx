"use client";

import { useEffect, useState } from "react";

const STEP_MS = 3_500;

/** Messages qui défilent pendant la génération ; le dernier reste affiché jusqu'au résultat. */
export function ProgressMessages({ messages }: { messages: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setIndex((current) => Math.min(current + 1, messages.length - 1)), STEP_MS);
    return () => clearInterval(timer);
  }, [messages.length]);

  return (
    <p key={index} role="status" className="animate-in fade-in text-lg font-medium text-primary duration-500">
      {messages[index]}
    </p>
  );
}
