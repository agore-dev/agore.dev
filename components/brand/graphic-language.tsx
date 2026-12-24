type GraphicItem = { title: string; text: string };

export function GraphicLanguage({ items }: { items: GraphicItem[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {items.map((item, index) => {
        const dark = index === 1;
        const neutral = dark ? '#9BA3B0' : '#B5B5AC';
        const point = dark ? '#F7F7F2' : '#111318';
        return (
          <article
            key={item.title}
            className={`brand-panel overflow-hidden ${dark ? 'border-[#2A2F3B] bg-[#111318] text-[#F5F5F0]' : ''}`}
          >
            <div className={`relative h-44 overflow-hidden border-b ${dark ? 'border-white/10 bg-[#111318]' : 'border-[#E2E1D8] bg-[#F7F7F2]'}`}>
              <span className={`absolute top-4 left-4 z-10 font-mono text-[13px] tracking-[0.12em] ${dark ? 'text-white/60' : 'text-[#464C57]'}`}>
                0{index + 1} / {index === 0 ? 'NODE' : index === 1 ? 'PATH' : 'GRID'}
              </span>
              {index === 0 ? (
                <svg className="h-full w-full" viewBox="0 0 320 176" aria-hidden="true">
                  <g fill="none" stroke={neutral} strokeOpacity=".65" strokeWidth=".8">
                    <path d="M56 88H264M160 32V144M56 88L160 32L264 88L160 144Z" />
                    <path d="M56 56H264M56 120H264M96 24V152M224 24V152" strokeOpacity=".22" />
                  </g>
                  <g fill="#68E0B4"><circle cx="56" cy="88" r="6" /><circle cx="160" cy="32" r="6" /></g>
                  <g fill="#8A8FF0"><circle cx="264" cy="88" r="6" /><circle cx="160" cy="144" r="6" /></g>
                  <circle cx="160" cy="88" r="5" fill={point} />
                  <circle cx="160" cy="88" r="12" fill="none" stroke={neutral} strokeWidth=".8" strokeDasharray="2 3" />
                </svg>
              ) : index === 1 ? (
                <svg className="h-full w-full" viewBox="0 0 320 176" aria-hidden="true">
                  <g fill="none" stroke="#9BA3B0" strokeOpacity=".12" strokeWidth=".8">
                    <path d="M0 44H320M0 88H320M0 132H320M80 0V176M160 0V176M240 0V176" />
                  </g>
                  <g fill="none" strokeWidth="1.25">
                    <path d="M32 128C88 28 128 28 160 88S232 152 288 52" stroke="#68E0B4" />
                    <path d="M32 56C88 132 136 142 184 74S244 66 288 112" stroke="#8A8FF0" />
                  </g>
                  <g fill="#F7F7F2"><circle cx="32" cy="128" r="3" /><circle cx="288" cy="52" r="3" /></g>
                  <g fill="#111318" stroke="#F7F7F2" strokeWidth="1"><circle cx="160" cy="88" r="4" /></g>
                </svg>
              ) : (
                <svg className="h-full w-full" viewBox="0 0 320 176" aria-hidden="true">
                  <g fill="none" stroke={neutral} strokeOpacity=".48" strokeWidth=".8">
                    <path d="M0 44H320M0 88H320M0 132H320M80 0V176M160 0V176M240 0V176" />
                    <rect x="80" y="44" width="80" height="44" stroke="#8A8FF0" strokeOpacity="1" />
                    <rect x="160" y="88" width="80" height="44" stroke="#68E0B4" strokeOpacity="1" />
                    <path d="M72 36H88M80 28V44M152 36H168M160 28V44M232 80H248M240 72V88" stroke="#111318" strokeOpacity=".45" />
                  </g>
                  <circle cx="160" cy="88" r="4" fill={point} />
                </svg>
              )}
            </div>
            <div className="p-6">
              <span className={`block h-px w-8 ${index === 1 ? 'bg-brand-periwinkle' : 'bg-brand-mint'}`} aria-hidden="true" />
              <h3 className="h3-display mt-5 !text-[1.45rem]">{item.title}</h3>
              <p className={`mt-3 text-sm leading-6 ${dark ? 'text-[#9BA3B0]' : 'text-muted-foreground'}`}>{item.text}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
