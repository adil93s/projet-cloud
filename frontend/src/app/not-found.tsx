import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="font-display text-7xl font-extrabold text-accent">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold">Cette page n&apos;existe pas</h1>
      <Link href="/" className="mt-6 inline-block font-semibold underline">
        Retour aux événements
      </Link>
    </div>
  );
}
