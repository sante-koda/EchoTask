export function AuthBrandPanel() {
  return (
    <div className="relative flex h-full min-h-[400px] flex-col items-center justify-center overflow-hidden rounded-l-[32px] bg-gradient-to-br from-[#1F3D1A] via-[#3D6B28] to-[#8FE000] p-10 text-center">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-[#8FE000]/20 blur-[80px]" />
        <div className="absolute -bottom-20 -right-10 h-[250px] w-[250px] rounded-full bg-[#1F3D1A]/30 blur-[80px]" />
        <div className="absolute left-1/2 top-1/3 h-[200px] w-[200px] -translate-x-1/2 rounded-full bg-[#6BB300]/15 blur-[60px]" />
      </div>

      <div className="relative flex flex-col items-center">
        <h1 className="select-none text-[100px] font-black leading-none tracking-[-4px] text-white/10 sm:text-[120px] lg:text-[140px]">
          ECHOTASK
        </h1>

        <div className="relative -mt-16 mb-4 h-36 w-36 sm:h-44 sm:w-44">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#8FE000] via-[#6BB300] to-[#1F3D1A] shadow-xl" />
          <div
            className="absolute top-3 left-4 h-14 w-20 rounded-full bg-white/25 blur-sm"
            style={{ transform: "rotate(-20deg)" }}
          />
          <div className="absolute top-8 left-8 h-6 w-3 rounded-full bg-white/40 blur-[2px]" />
          <div className="absolute bottom-6 right-6 h-8 w-8 rounded-full bg-[#1F3D1A]/20 blur-sm" />
        </div>

        <p className="-mt-2 select-none text-2xl font-black tracking-[6px] text-white/15 sm:text-3xl">
          INSIGHTS
        </p>
      </div>

      <div className="relative mt-auto">
        <h2 className="text-xl font-bold text-white sm:text-2xl">
          Intelligent Meeting Insights
        </h2>
        <p className="mt-2 max-w-xs text-sm text-white/70 leading-relaxed">
          Turn every recorded conversation into clear summaries, action items, key decisions, and follow-ups — automatically.
        </p>
      </div>
    </div>
  );
}
