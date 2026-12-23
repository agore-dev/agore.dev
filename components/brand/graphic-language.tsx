type GraphicItem = { title: string; text: string };

export function GraphicLanguage({ items }: { items: GraphicItem[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-px border border-white/35 bg-white/20 shadow-[7px_7px_0_#68e0b4]">
      {items.map((item, index) => (
        <article key={item.title} className="bg-[#0d121a] p-6">
          <div className="relative h-36 overflow-hidden border border-white/20 bg-[#0a0f17]">
            {index === 0 ? (
              <svg className="h-full w-full" viewBox="0 0 240 144" aria-hidden="true">
                <g fill="none" stroke="#A1A1AA" stroke-opacity=".45">
                  <path d="M40 72H200M120 24V120M40 72L120 24L200 72L120 120Z" />
                </g>
                <g fill="#68E0B4"><circle cx="40" cy="72" r="6" /><circle cx="120" cy="24" r="6" /></g>
                <g fill="#8A8FF0"><circle cx="200" cy="72" r="6" /><circle cx="120" cy="120" r="6" /></g>
                <circle cx="120" cy="72" r="5" fill="#F7F7F2" />
              </svg>
            ) : index === 1 ? (
              <svg className="h-full w-full" viewBox="0 0 240 144" aria-hidden="true">
                <g fill="none" stroke-width="1.5">
                  <path d="M24 104C64 20 96 20 120 72S176 124 216 40" stroke="#68E0B4" />
                  <path d="M24 44C64 108 104 116 140 60S184 52 216 92" stroke="#8A8FF0" />
                </g>
                <g fill="#F7F7F2"><circle cx="24" cy="104" r="3" /><circle cx="216" cy="40" r="3" /></g>
              </svg>
            ) : (
              <svg className="h-full w-full" viewBox="0 0 240 144" aria-hidden="true">
                <g fill="none" stroke="#A1A1AA" stroke-opacity=".35">
                  <path d="M0 36H240M0 72H240M0 108H240M60 0V144M120 0V144M180 0V144" />
                  <rect x="60" y="36" width="60" height="36" stroke="#8A8FF0" />
                  <rect x="120" y="72" width="60" height="36" stroke="#68E0B4" />
                </g>
              </svg>
            )}
          </div>
          <h3 className="mt-6 text-lg font-semibold">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-white/65">{item.text}</p>
        </article>
      ))}
    </div>
  );
}
