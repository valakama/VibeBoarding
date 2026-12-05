"use client";

import { useActionState, useRef, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { uploadCv, type ProfileActionState } from "./actions";

const INITIAL_STATE: ProfileActionState = { error: null, savedAt: null };

type CvUploadButtonProps = {
  children: ReactNode;
  className?: string;
};

/** Bouton qui ouvre le sélecteur de fichier et envoie le PDF dès qu'il est choisi. */
export function CvUploadButton({ children, className }: CvUploadButtonProps) {
  const [state, action, pending] = useActionState(uploadCv, INITIAL_STATE);
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form ref={formRef} action={action} className="flex flex-col gap-2">
      <input
        ref={inputRef}
        type="file"
        name="cv"
        accept="application/pdf,.pdf"
        aria-label="Ton CV en PDF"
        className="sr-only"
        onChange={() => formRef.current?.requestSubmit()}
      />
      <button
        type="button"
        disabled={pending}
        onClick={() => inputRef.current?.click()}
        className={cn("disabled:opacity-60", className)}
      >
        {pending ? "Envoi du CV…" : children}
      </button>
      {state.error ? (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}
