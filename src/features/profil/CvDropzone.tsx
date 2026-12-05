import { ShieldCheck, Upload } from "lucide-react";

import { startWithoutCv } from "./actions";
import { CvUploadButton } from "./CvUploadButton";

/** Sans CV : dépôt du PDF avec la mention de confidentialité, ou formulaire vide. */
export function CvDropzone({ managerName }: { managerName: string | null }) {
  return (
    <section
      aria-labelledby="dropzone-title"
      className="flex max-w-[720px] flex-col gap-6 rounded-3xl border-2 border-dashed border-input bg-card p-8"
    >
      <div className="flex flex-col gap-2">
        <h2 id="dropzone-title" className="m-0 font-heading text-xl font-semibold">
          Dépose ton CV, on remplit le reste
        </h2>
        <p className="m-0 text-muted-foreground">
          L&apos;IA lit ton CV (PDF, 5 Mo au plus) et préremplit ton profil. Tu relis et corriges avant de valider.
        </p>
      </div>
      <CvUploadButton className="flex h-[52px] items-center justify-center gap-2.5 self-start rounded-full bg-primary px-[26px] font-semibold text-primary-foreground hover:bg-primary-hover">
        <Upload className="size-4" aria-hidden="true" />
        Choisir mon CV (PDF)
      </CvUploadButton>
      <div className="flex gap-3 rounded-2xl bg-muted p-4 text-sm">
        <ShieldCheck className="mt-0.5 size-5 flex-none text-status-done-fg" aria-hidden="true" />
        <p className="m-0 leading-normal">
          Ton CV sert uniquement à préremplir ce profil. Seule l&apos;IA le lit ; {managerName ?? "ton manager"} voit ton
          avancement, pas le détail de tes réponses. Il est <strong>supprimé dès que tu valides</strong> ton profil.
        </p>
      </div>
      <form action={startWithoutCv}>
        <button type="submit" className="text-sm font-semibold text-link underline-offset-4 hover:text-link-hover hover:underline">
          Je n&apos;ai pas de CV sous la main
        </button>
      </form>
    </section>
  );
}
