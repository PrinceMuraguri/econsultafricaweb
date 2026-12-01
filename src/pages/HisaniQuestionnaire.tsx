import SEO from "@/components/SEO";

export default function HisaniQuestionnaire() {
  return (
    <main className="h-[100dvh] w-full bg-background">
      <SEO
        title="Hisani Developer Cohort Questionnaire — Econsult Africa"
        description="Complete the Hisani Developer Cohort preliminary technical and data access questionnaire prepared by Econsult Africa."
        path="/questionnaires/hisani"
      />
      <iframe
        src="/questionnaires/hisani.html"
        title="Hisani Developer Cohort preliminary technical and data access questionnaire"
        className="block h-full w-full border-0"
      />
    </main>
  );
}
