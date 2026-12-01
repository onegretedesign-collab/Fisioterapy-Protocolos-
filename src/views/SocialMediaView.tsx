import React, { useMemo, useState } from 'react';
import { Copy, Film, LayoutGrid, Smartphone } from 'lucide-react';
import { SOCIAL_CONTENTS } from '../data/clinicalData';

interface SocialMediaViewProps {
  onNotify: (msg: string) => void;
}

type FormatFilter = 'Todos' | 'Reels' | 'Feed' | 'Stories';

export const SocialMediaView: React.FC<SocialMediaViewProps> = ({ onNotify }) => {
  const [format, setFormat] = useState<FormatFilter>('Todos');

  const counts = useMemo(
    () => ({
      Todos: SOCIAL_CONTENTS.length,
      Reels: SOCIAL_CONTENTS.filter((s) => s.format === 'Reels').length,
      Feed: SOCIAL_CONTENTS.filter((s) => s.format === 'Feed').length,
      Stories: SOCIAL_CONTENTS.filter((s) => s.format === 'Stories').length,
    }),
    []
  );

  const filtered = useMemo(
    () =>
      format === 'Todos'
        ? SOCIAL_CONTENTS
        : SOCIAL_CONTENTS.filter((item) => item.format === format),
    [format]
  );

  const handleCopy = async (item: (typeof SOCIAL_CONTENTS)[number]) => {
    const text = [
      `${item.title} (${item.format} · ${item.durationOrSlides})`,
      '',
      `Gancho: ${item.hook}`,
      '',
      'Roteiro:',
      ...item.script.map((s) => `- ${s}`),
      '',
      `CTA: ${item.cta}`,
      '',
      item.hashtags,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      onNotify(`Roteiro "${item.title}" copiado!`);
    } catch {
      onNotify('Não foi possível copiar automaticamente.');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Conteúdo para Redes Sociais</h1>
        <p className="text-sm text-slate-600 mt-1">
          Roteiros educativos prontos para Instagram (Reels, Feed e Stories) para atrair e educar seus pacientes.
        </p>
      </div>

      {/* Format Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { key: 'Todos', label: `Todos (${counts.Todos})` },
            { key: 'Reels', label: `Reels (${counts.Reels})`, icon: Film },
            { key: 'Feed', label: `Feed (${counts.Feed})`, icon: LayoutGrid },
            { key: 'Stories', label: `Stories (${counts.Stories})`, icon: Smartphone },
          ] as {
            key: FormatFilter;
            label: string;
            icon?: React.ComponentType<{ className?: string }>;
          }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = format === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFormat(tab.key)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                active
                  ? 'bg-emerald-700 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {Icon && <Icon className="w-3.5 h-3.5" />}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="pb-3 border-b border-slate-100">
                <p className="text-xs font-medium text-emerald-700">
                  {item.format} · {item.durationOrSlides}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">{item.title}</h2>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs text-slate-800">
                <span className="font-semibold text-slate-900">Abertura / Gancho: </span>
                {item.hook}
              </div>

              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                {item.script.map((line, i) => (
                  <li key={i}>{line}</li>
                ))}
              </ul>

              <div className="text-xs text-slate-600 space-y-1 pt-1">
                <p>
                  <strong className="font-semibold text-slate-800">Chamada (CTA):</strong>{' '}
                  {item.cta}
                </p>
                <p className="text-slate-400 break-words">{item.hashtags}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleCopy(item)}
              className="w-full py-2.5 px-4 rounded-lg border border-slate-200 hover:bg-emerald-50 hover:border-emerald-600/40 hover:text-emerald-900 text-xs font-semibold text-slate-800 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
              Copiar Texto
            </button>
          </article>
        ))}
      </div>
    </div>
  );
};
