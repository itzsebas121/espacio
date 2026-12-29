import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-16 py-24">
      <h1 className="text-2xl font-semibold">Esta página no existe</h1>
      <p className="mt-2 text-muted">Puede que se haya eliminado definitivamente.</p>
      <Link href="/" className="mt-6 inline-block text-accent hover:underline">
        Volver al inicio
      </Link>
    </div>
  );
}
