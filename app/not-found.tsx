import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div>
        <p className="t-label muted">404</p>
        <h1 className="mt-6 font-serif text-[clamp(3rem,8vw,6rem)] leading-none">
          Nothing here, <span className="italic">yet.</span>
        </h1>
        <Link href="/" className="link mt-10">
          Back to the start
        </Link>
      </div>
    </main>
  );
}
