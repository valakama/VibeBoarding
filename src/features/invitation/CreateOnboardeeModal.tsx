"use client";

import { FileText, Mail, Plus, Upload, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { createOnboardeeFromForm } from "./actions";
import { MAX_CV_BYTES } from "./validation";

function getSubmitLabel(isPending: boolean, sendInvitation: boolean): string {
  if (isPending) return "Création...";
  if (sendInvitation) return "Créer et envoyer l'invitation";
  return "Créer le compte";
}

function CvUploadField({
  cvFile,
  onSelectFile,
  onClear,
}: {
  cvFile: File | null;
  onSelectFile: (file: File | null) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClear = () => {
    if (inputRef.current) inputRef.current.value = "";
    onClear();
  };

  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-dashed border-primary/40 bg-secondary/40 p-4">
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-primary"
      >
        {cvFile ? <FileText className="size-4" /> : <Upload className="size-4" />}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-sm">
        <strong className="truncate font-semibold">
          {cvFile ? cvFile.name : "Joindre son CV (facultatif)"}
        </strong>
        <span className="text-muted-foreground">
          {cvFile
            ? `${(cvFile.size / 1024).toFixed(0)} Ko · PDF prêt à être importé`
            : "Il servira à préremplir son profil (PDF, 5 Mo max)."}
        </span>
      </div>
      <input
        ref={inputRef}
        id="onboardee-cv"
        name="cv"
        type="file"
        accept="application/pdf,.pdf"
        onChange={(e) => onSelectFile(e.target.files?.[0] ?? null)}
        className="sr-only"
      />
      {cvFile ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleClear}
          className="rounded-full"
        >
          <X className="size-3.5" aria-hidden="true" />
          Retirer
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          className="rounded-full"
        >
          Parcourir
        </Button>
      )}
    </div>
  );
}

function OnboardeeIdentityFields({
  managerName,
  teamName,
}: {
  managerName: string;
  teamName: string;
}) {
  return (
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-prenom">Prénom</Label>
        <Input id="n-prenom" name="firstName" placeholder="Prénom" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-nom">Nom</Label>
        <Input id="n-nom" name="lastName" placeholder="Nom" required />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <Label htmlFor="n-mail">E-mail professionnel</Label>
        <Input
          id="n-mail"
          name="email"
          type="email"
          placeholder="prenom.nom@nebula.example"
          required
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-poste">Poste</Label>
        <Input id="n-poste" name="jobTitle" placeholder="Ex. : Data analyst" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-date">Date d&apos;arrivée</Label>
        <Input id="n-date" name="arrivalDate" type="date" required />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-equipe">Équipe</Label>
        <Input
          id="n-equipe"
          value={teamName}
          readOnly
          className="bg-muted text-muted-foreground"
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="n-manager">Manager</Label>
        <Input
          id="n-manager"
          value={`${managerName} (toi)`}
          readOnly
          className="bg-muted text-muted-foreground"
        />
      </div>
    </div>
  );
}

function validateClientCv(file: File): string | null {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (!isPdf) return "Le CV doit être un fichier PDF.";
  if (file.size > MAX_CV_BYTES) return "Le CV ne doit pas dépasser 5 Mo.";
  return null;
}

function CreateOnboardeeForm({
  managerName,
  teamName,
  onSuccess,
  onCancel,
}: {
  managerName: string;
  teamName: string;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [sendInvitation, setSendInvitation] = useState(true);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSelectCv = (file: File | null) => {
    setError(null);
    if (!file) {
      setCvFile(null);
      return;
    }
    const cvError = validateClientCv(file);
    if (cvError) {
      setError(cvError);
      return;
    }
    setCvFile(file);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    if (cvFile) formData.set("cv", cvFile);

    startTransition(async () => {
      const result = await createOnboardeeFromForm(formData);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      toast.success(
        result.invitationSent ? "Compte créé et invitation envoyée." : "Compte onboardé créé.",
      );
      form.reset();
      setCvFile(null);
      setSendInvitation(true);
      onSuccess();
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <OnboardeeIdentityFields managerName={managerName} teamName={teamName} />
      <CvUploadField cvFile={cvFile} onSelectFile={handleSelectCv} onClear={() => setCvFile(null)} />
      <label className="flex items-center gap-2.5 text-sm">
        <input
          type="checkbox"
          name="sendInvitation"
          checked={sendInvitation}
          onChange={(e) => setSendInvitation(e.target.checked)}
          className="size-4 accent-primary"
        />
        Envoyer l&apos;invitation par e-mail dès la création
      </label>
      {error ? (
        <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="flex flex-wrap justify-end gap-2.5 pt-1">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isPending} className="rounded-full px-5">
          Annuler
        </Button>
        <Button type="submit" disabled={isPending} className="rounded-full px-5">
          <Mail className="size-4" aria-hidden="true" />
          {getSubmitLabel(isPending, sendInvitation)}
        </Button>
      </div>
    </form>
  );
}

export function CreateOnboardeeModal({
  managerName,
  teamName,
}: {
  managerName: string;
  teamName: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const handleSuccess = () => {
    setOpen(false);
    router.refresh();
  };

  return (
    <>
      <Button type="button" onClick={() => setOpen(true)} className="rounded-full px-5">
        <Plus className="h-4 w-4" aria-hidden="true" />
        Créer un compte onboardé
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl p-7 sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl font-bold">
              Créer un compte onboardé
            </DialogTitle>
            <DialogDescription>
              La personne recevra un e-mail d&apos;invitation pour se connecter en SSO.
            </DialogDescription>
          </DialogHeader>
          <CreateOnboardeeForm
            managerName={managerName}
            teamName={teamName}
            onSuccess={handleSuccess}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
