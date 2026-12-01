export function SiteFooter() {
  return (
    <footer className="mt-24 overflow-hidden border-t border-line">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 pt-8 text-sm text-muted sm:px-8 lg:flex-row lg:justify-between">
        <p>Projet Cloud EFREI — Adil Chetouani &amp; Aïssa Mehenni</p>
        <p className="font-mono text-xs uppercase tracking-wider">Spring Boot · gRPC · PostgreSQL · Kubernetes · Istio · Next.js</p>
      </div>
      <p aria-hidden className="font-poster -mb-[0.12em] mt-6 select-none whitespace-nowrap text-center text-[21vw] text-ink/[0.07]">
        billetterie
      </p>
    </footer>
  );
}
