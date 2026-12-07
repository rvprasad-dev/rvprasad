export default function ServicesPage() {
  return (
    <main className="w-full bg-white text-neutral-950">
      <section
        data-nav-tone="light"
        data-service="Design Systems"
        className="flex min-h-screen w-full flex-col items-center justify-center border-b border-neutral-200 px-6 text-center"
      >
        <h1 className="text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">
          Services
        </h1>
        <p className="mt-4 text-[13px] font-medium text-neutral-500">
          Design Systems
        </p>
      </section>

      <section
        data-nav-tone="dark"
        data-service="Web Engineering"
        className="flex min-h-screen w-full flex-col items-center justify-center bg-black px-6 text-center text-white"
      >
        <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Web Engineering
        </h2>
      </section>

      <section
        data-nav-tone="light"
        data-service="Motion & Interaction"
        className="flex min-h-screen w-full flex-col items-center justify-center bg-white px-6 text-center text-neutral-950"
      >
        <h2 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
          Motion &amp; Interaction
        </h2>
      </section>
    </main>
  );
}
