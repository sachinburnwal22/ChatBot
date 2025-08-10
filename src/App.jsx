"use client";

import PIQChatbot from "./components/piq-chatbot";

export default function Page() {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#556B2F] text-neutral-50">
      {/* Animated gradient backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Large radial gradient glow */}
        <div
          className="absolute -top-48 -left-48 h-[420px] w-[420px] rounded-full opacity-50 blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, #39FF14 0%, rgba(57,255,20,0) 65%)",
          }}
        />
        <div
          className="absolute -bottom-56 -right-56 h-[520px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{
            background:
              "radial-gradient(closest-side, #39FF14 0%, rgba(57,255,20,0) 70%)",
          }}
        />
        {/* Subtle animated pattern */}
        <div className="absolute inset-0 opacity-[0.10] mix-blend-overlay pattern-mask" />
      </div>

      <div className="relative mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <PIQChatbot />
      </div>

      <style jsx global>{`
        /* Animated subtle pattern: diagonal neon lines */
        .pattern-mask {
          background-image: repeating-linear-gradient(
            135deg,
            rgba(255, 255, 255, 0.15) 0px,
            rgba(255, 255, 255, 0.15) 2px,
            transparent 2px,
            transparent 16px
          );
          animation: movePattern 30s linear infinite;
        }
        @keyframes movePattern {
          0% {
            transform: translateY(0);
          }
          100% {
            transform: translateY(-2000px);
          }
        }
      `}</style>
    </main>
  );
}
