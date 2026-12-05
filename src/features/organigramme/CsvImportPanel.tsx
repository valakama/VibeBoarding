"use client";

import { AlertTriangle, Check, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SectionCard } from "@/components/vb/section-card";

import { importOrgCsvAction } from "./actions";
import { parseOrgCsv, type CsvPreviewResult } from "./model";

function CsvPreviewTable({ preview }: { preview: CsvPreviewResult }) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b bg-muted/40 text-xs text-muted-foreground">
            <th className="px-3 py-2">Ligne</th>
            <th className="px-3 py-2">Nom</th>
            <th className="px-3 py-2">Poste</th>
            <th className="px-3 py-2">Équipe</th>
            <th className="px-3 py-2">Manager / Statut</th>
          </tr>
        </thead>
        <tbody>
          {preview.rows.map((row) => (
            <tr
              key={`${row.lineNumber}-${row.fullName}`}
              className={row.error ? "border-t bg-destructive/10" : "border-t"}
            >
              <td className="px-3 py-2 tabular-nums text-muted-foreground">{row.lineNumber}</td>
              <td className="px-3 py-2 font-medium">{row.fullName || "—"}</td>
              <td className="px-3 py-2">{row.jobTitle || "—"}</td>
              <td className="px-3 py-2">{row.teamName || "Direction"}</td>
              <td className="px-3 py-2">
                {row.error ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-destructive">
                    <AlertTriangle className="size-3.5" aria-hidden="true" />
                    {row.error}
                  </span>
                ) : (
                  row.managerName || "—"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CsvImportActions({
  mode,
  preview,
  isPending,
  onModeChange,
  onConfirm,
}: {
  mode: "merge" | "replace";
  preview: CsvPreviewResult;
  isPending: boolean;
  onModeChange: (next: "merge" | "replace") => void;
  onConfirm: () => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-sm">
          <label className="flex items-center gap-1.5 font-medium">
            <input
              type="radio"
              name="import-mode"
              checked={mode === "merge"}
              onChange={() => onModeChange("merge")}
              className="accent-primary"
            />
            Fusionner
          </label>
          <label className="flex items-center gap-1.5 font-medium">
            <input
              type="radio"
              name="import-mode"
              checked={mode === "replace"}
              onChange={() => onModeChange("replace")}
              className="accent-primary"
            />
            Remplacer
          </label>
        </div>
        <Button
          type="button"
          disabled={isPending || preview.errorCount > 0 || preview.rows.length === 0}
          onClick={onConfirm}
          className="rounded-full px-5"
        >
          <Check className="size-4" aria-hidden="true" />
          {isPending ? "Import en cours…" : `Importer (${preview.rows.length})`}
        </Button>
      </div>
      <CsvPreviewTable preview={preview} />
    </div>
  );
}

export function CsvImportPanel({ existingNames }: { existingNames: readonly string[] }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [csvText, setCsvText] = useState<string | null>(null);
  const [mode, setMode] = useState<"merge" | "replace">("merge");
  const [isPending, startTransition] = useTransition();

  const preview =
    csvText !== null ? parseOrgCsv(csvText, mode === "merge" ? existingNames : []) : null;

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setCsvText(await file.text());
  };

  const handleConfirmImport = () => {
    if (!csvText) return;
    startTransition(async () => {
      const res = await importOrgCsvAction({ csvText, mode });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success(`${res.count ?? 0} personne(s) importée(s).`);
      setCsvText(null);
      setFileName(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    });
  };

  return (
    <SectionCard title="Importer un fichier CSV" className="gap-4">
      <div className="flex flex-col items-center justify-center gap-2.5 rounded-2xl border-2 border-dashed border-primary/40 bg-secondary/35 p-6 text-center">
        <span className="grid size-11 place-items-center rounded-xl bg-secondary text-primary">
          <Upload className="size-5" aria-hidden="true" />
        </span>
        <strong className="text-sm font-semibold">{fileName ?? "Importer un fichier CSV"}</strong>
        <span className="text-xs text-muted-foreground">
          Colonnes : nom, poste, équipe, manager, e-mail
        </span>
        <input
          ref={inputRef}
          id="org-csv-input"
          type="file"
          accept=".csv,text/csv"
          onChange={handleFileChange}
          className="sr-only"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
          className="mt-1 rounded-full"
        >
          Choisir un CSV
        </Button>
      </div>
      {preview ? (
        <CsvImportActions
          mode={mode}
          preview={preview}
          isPending={isPending}
          onModeChange={setMode}
          onConfirm={handleConfirmImport}
        />
      ) : null}
    </SectionCard>
  );
}
