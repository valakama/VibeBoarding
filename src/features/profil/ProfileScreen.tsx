import { Suspense } from "react";

import { Bado } from "@/components/bado/bado";

import { CvDropzone } from "./CvDropzone";
import { countOrigins, type ProfileValues, type StoredOrigins } from "./fields";
import { ProfileAside } from "./ProfileAside";
import { ProfileForm } from "./ProfileForm";
import { extractAndStoreProfile, type ProfilePageData } from "./store";

type ProfileScreenProps = { data: ProfilePageData; email: string };

function Intro({ prefilled }: { prefilled: boolean }) {
  return (
    <div className="flex max-w-[720px] flex-col gap-2">
      <h1 className="m-0 font-heading text-3xl leading-[1.1] font-bold tracking-[-0.02em] sm:text-4xl">
        On a fait le plus gros pour toi
      </h1>
      <p className="m-0 text-[17px] leading-normal text-muted-foreground">
        {prefilled
          ? "Ton profil est prérempli à partir de ton CV. Vérifie, corrige ou complète : ces infos servent à générer ton parcours et tes missions."
          : "Complète ton profil : ces infos servent à générer ton parcours et tes missions."}
      </p>
    </div>
  );
}

function Analyzing() {
  return (
    <div role="status" className="flex flex-col items-center gap-4 rounded-3xl border bg-card px-6 py-14 text-center">
      <Bado state="reflexion" size={140} animated loading="eager" />
      <p className="m-0 font-heading text-lg font-semibold">Bado lit ton CV…</p>
      <p className="m-0 text-sm text-muted-foreground">Quelques secondes : on préremplit ton profil.</p>
    </div>
  );
}

type EditorProps = {
  data: ProfilePageData;
  values: ProfileValues;
  origins: StoredOrigins;
};

function ProfileEditor({ data, values, origins }: EditorProps) {
  return (
    <div className="flex flex-wrap items-start gap-7">
      <ProfileForm
        values={values}
        origins={origins}
        jobTitle={data.jobTitle}
        teamName={data.teamName}
        managerName={data.managerName}
      />
      <ProfileAside fileName={data.cv?.fileName ?? null} counts={countOrigins(values, origins)} managerName={data.managerName} />
    </div>
  );
}

async function ExtractedEditor({ data, email }: ProfileScreenProps) {
  const extracted = data.cv ? await extractAndStoreProfile(data.onboardingId, data.cv.id, email) : null;
  if (!extracted) return <CvDropzone managerName={data.managerName} />;
  return <ProfileEditor data={data} values={extracted.values} origins={extracted.origins} />;
}

function Body({ data, email }: ProfileScreenProps) {
  if (data.profile) return <ProfileEditor data={data} values={data.profile.values} origins={data.profile.origins} />;
  if (!data.cv) return <CvDropzone managerName={data.managerName} />;
  return (
    <Suspense fallback={<Analyzing />}>
      <ExtractedEditor data={data} email={email} />
    </Suspense>
  );
}

/** Écran Profil : prérempli depuis le CV (IA ou repli), dépôt du CV, ou formulaire vide. */
export function ProfileScreen({ data, email }: ProfileScreenProps) {
  const prefilled = Boolean(data.cv) || Boolean(data.profile?.extracted);
  return (
    <div className="flex flex-col gap-7">
      <Intro prefilled={prefilled} />
      <Body data={data} email={email} />
    </div>
  );
}
