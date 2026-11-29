import ParticleMark from "@/app/components/particle-mark/ParticleMark";

export default function ParticleMarkTestPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-black">
      <div className="aspect-square w-[min(90vw,720px)]">
        <ParticleMark count={12000} stars color="#AC201C" />
      </div>
    </main>
  );
}
