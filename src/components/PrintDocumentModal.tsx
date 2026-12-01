import React from 'react';
import { Download, Printer, X } from 'lucide-react';
import { PatientSummaryPrintData, PrintableDocument, ProfessionalProfile } from '../types';

interface PrintDocumentModalProps {
  documentData: PrintableDocument | null;
  professional: ProfessionalProfile;
  onClose: () => void;
}

function formatDateBr(value?: string): string {
  if (!value) return '—';
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`;
  }
  return value;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function computeSummaryMetrics(summary: PatientSummaryPrintData) {
  const sortedEvolutions = [...summary.evolutions].sort(
    (a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date)
  );
  const sortedAnamneses = [...summary.anamneses].sort((a, b) =>
    b.date.localeCompare(a.date)
  );

  const firstEva =
    sortedEvolutions.length > 0
      ? sortedEvolutions[0].evaBefore
      : sortedAnamneses.length > 0
        ? sortedAnamneses[sortedAnamneses.length - 1].painEva
        : null;

  const latestEva =
    sortedEvolutions.length > 0
      ? sortedEvolutions[sortedEvolutions.length - 1].evaAfter
      : sortedAnamneses.length > 0
        ? sortedAnamneses[0].painEva
        : null;

  const evaDelta =
    firstEva !== null && latestEva !== null ? latestEva - firstEva : null;

  const allDates = [
    ...sortedAnamneses.map((a) => a.date),
    ...sortedEvolutions.map((e) => e.date),
  ]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));

  return {
    sortedEvolutions,
    sortedAnamneses,
    firstEva,
    latestEva,
    evaDelta,
    lastVisitDate: allDates[0] ? formatDateBr(allDates[0]) : '—',
  };
}

function buildSummaryDownloadHtml(
  summary: PatientSummaryPrintData,
  documentData: PrintableDocument,
  professional: ProfessionalProfile
): string {
  const { patient } = summary;
  const {
    sortedAnamneses,
    sortedEvolutions,
    firstEva,
    latestEva,
    evaDelta,
    lastVisitDate,
  } = computeSummaryMetrics(summary);

  const evaSummaryText =
    firstEva !== null && latestEva !== null
      ? `${firstEva}/10 → ${latestEva}/10${
          evaDelta !== null && evaDelta !== 0
            ? ` (${evaDelta > 0 ? `+${evaDelta}` : evaDelta} pts)`
            : ' (estável)'
        }`
      : 'Sem registro';

  const anamnesesHtml =
    sortedAnamneses.length === 0
      ? `<p class="empty-note">Nenhuma ficha de anamnese registrada até a emissão deste resumo.</p>`
      : sortedAnamneses
          .map((ana, index) => {
            const detailRows = [
              ['Queixa Principal', ana.chiefComplaint],
              ['História da Moléstia Atual (HMA)', ana.hma],
              ['Antecedentes Pessoais / Cirúrgicos', ana.pastHistory],
              ['Medicações em Uso', ana.medications],
              ['Inspeção', ana.inspection],
              ['Palpação', ana.palpation],
              ['Amplitude de Movimento (ADM)', ana.rom],
              ['Força Muscular', ana.muscleStrength],
              ['Testes Especiais', ana.specialTests],
              ['Avaliação Funcional', ana.functionalAssessment],
              ['Diagnóstico Fisioterapêutico', ana.physioDiagnosis],
              ['Objetivos do Tratamento', ana.treatmentGoals],
            ].filter(([, val]) => Boolean(val && val.trim()));

            const gridItems = detailRows
              .map(
                ([label, val]) => `
                <div class="field-item">
                  <div class="field-label">${escapeHtml(label)}</div>
                  <div class="field-val">${escapeHtml(val)}</div>
                </div>`
              )
              .join('');

            return `
              <div class="record-box">
                <div class="record-header">
                  <strong>Avaliação #${sortedAnamneses.length - index} — ${escapeHtml(formatDateBr(ana.date))}</strong>
                  <span class="mono">EVA Inicial: ${ana.painEva}/10</span>
                </div>
                <div class="field-grid">${gridItems || '<p class="empty-note">Sem campos clínicos adicionais preenchidos.</p>'}</div>
              </div>`;
          })
          .join('');

  const evolutionsTableHtml =
    sortedEvolutions.length > 0
      ? `
        <table class="evo-table">
          <thead>
            <tr>
              <th>Sessão</th>
              <th>Data</th>
              <th>EVA Pré</th>
              <th>EVA Pós</th>
              <th>Variação</th>
            </tr>
          </thead>
          <tbody>
            ${sortedEvolutions
              .map((ev) => {
                const diff = ev.evaAfter - ev.evaBefore;
                const diffLabel = diff === 0 ? '0' : diff > 0 ? `+${diff}` : `${diff}`;
                return `
                  <tr>
                    <td class="mono">#${ev.sessionNumber}</td>
                    <td class="mono">${escapeHtml(formatDateBr(ev.date))}</td>
                    <td class="mono">${ev.evaBefore}/10</td>
                    <td class="mono">${ev.evaAfter}/10</td>
                    <td class="mono">${diffLabel}</td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table>`
      : '';

  const evolutionsListHtml =
    sortedEvolutions.length === 0
      ? `<p class="empty-note">Nenhuma evolução de sessão registrada até a emissão deste resumo.</p>`
      : sortedEvolutions
          .map((ev) => {
            const diff = ev.evaAfter - ev.evaBefore;
            const diffStr = diff === 0 ? 'estável' : diff > 0 ? `+${diff}` : `${diff}`;
            return `
              <div class="record-box">
                <div class="record-header">
                  <strong>Sessão #${ev.sessionNumber} — ${escapeHtml(formatDateBr(ev.date))}</strong>
                  <span class="mono">EVA: ${ev.evaBefore}/10 → ${ev.evaAfter}/10 (${diffStr})</span>
                </div>
                <div class="evo-body">
                  ${ev.subjective ? `<p><strong>Relato subjetivo:</strong> ${escapeHtml(ev.subjective)}</p>` : ''}
                  <p><strong>Condutas / Procedimentos:</strong> ${escapeHtml(ev.procedures)}</p>
                  ${ev.response ? `<p><strong>Resposta clínica:</strong> ${escapeHtml(ev.response)}</p>` : ''}
                  ${ev.nextPlan ? `<p><strong>Plano próxima sessão:</strong> ${escapeHtml(ev.nextPlan)}</p>` : ''}
                </div>
              </div>`;
          })
          .join('');

  const ndiHtml =
    summary.ndiResults && summary.ndiResults.length > 0
      ? `
        <section>
          <h2>Avaliações Complementares (NDI)</h2>
          <table class="evo-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Pontuação</th>
                <th>Percentual</th>
                <th>Classificação</th>
              </tr>
            </thead>
            <tbody>
              ${summary.ndiResults
                .map(
                  (ndi) => `
                <tr>
                  <td class="mono">${escapeHtml(formatDateBr(ndi.date))}</td>
                  <td class="mono">${ndi.score}/${ndi.maxScore}</td>
                  <td class="mono">${ndi.percentage}%</td>
                  <td>${escapeHtml(ndi.classification)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
        </section>`
      : '';

  const signatureHtml = documentData.signatureDataUrl
    ? `<img src="${documentData.signatureDataUrl}" alt="Assinatura do paciente" style="max-height:76px;margin:0 auto 6px;display:block;" />`
    : '';

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(documentData.title)} — ${escapeHtml(patient.name)}</title>
<style>
  @page { size: A4 portrait; margin: 12mm 14mm; }
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 820px; margin: 24px auto; padding: 0 20px; line-height: 1.5; font-size: 13px; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #425a08; padding-bottom: 12px; margin-bottom: 18px; }
  h1 { font-size: 19px; margin: 0 0 4px; color: #0f172a; }
  h2 { font-size: 13px; color: #334707; border-bottom: 1px solid #cbd5e1; padding-bottom: 5px; margin: 20px 0 10px; text-transform: none; }
  .subtitle { color: #475569; margin: 0 0 14px; font-size: 13px; }
  .mono { font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; }
  .info-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px 16px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 12px 14px; margin-bottom: 14px; }
  .info-cell.span-2 { grid-column: span 2; }
  .info-cell.span-3 { grid-column: span 3; }
  .info-label { font-size: 11px; color: #64748b; }
  .info-value { font-size: 12.5px; color: #0f172a; font-weight: 500; }
  .kpi-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; border-top: 1px solid #e2e8f0; border-bottom: 1px solid #e2e8f0; padding: 10px 0; margin-bottom: 18px; }
  .kpi-val { font-size: 15px; font-weight: 700; color: #0f172a; }
  .kpi-lbl { font-size: 11px; color: #64748b; }
  .record-box { border: 1px solid #e2e8f0; border-radius: 6px; margin-bottom: 10px; break-inside: avoid; page-break-inside: avoid; }
  .record-header { display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border-bottom: 1px solid #e2e8f0; padding: 7px 12px; font-size: 12.5px; }
  .field-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px 16px; padding: 10px 12px; }
  .field-label { font-size: 11px; color: #64748b; font-weight: 600; }
  .field-val { font-size: 12.5px; color: #1e293b; white-space: pre-line; }
  .evo-body { padding: 8px 12px; }
  .evo-body p { margin: 4px 0; font-size: 12.5px; color: #1e293b; white-space: pre-line; }
  .evo-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 12px; }
  .evo-table th, .evo-table td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
  .evo-table th { background: #f8fafc; color: #475569; font-weight: 600; }
  .empty-note { font-size: 12.5px; color: #64748b; font-style: italic; margin: 6px 0; }
  .signatures { margin-top: 32px; padding-top: 16px; border-top: 1px solid #e2e8f0; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; break-inside: avoid; }
  .sig-col { text-align: center; display: flex; flex-direction: column; justify-content: flex-end; }
  .sig-line { border-top: 1px solid #475569; padding-top: 6px; font-size: 11.5px; color: #475569; width: 240px; margin: 0 auto; }
</style>
</head>
<body>
  <header>
    <div>
      <strong style="font-size:16px;color:#334707;">${escapeHtml(professional.clinicName)}</strong><br />
      <span style="font-size:12.5px;color:#334155;">${escapeHtml(professional.name)} · ${escapeHtml(professional.crefito)}</span><br />
      <span style="font-size:11.5px;color:#64748b;">${escapeHtml(professional.specialty)}${professional.phone ? ' · ' + escapeHtml(professional.phone) : ''}</span>
    </div>
    <div style="text-align:right;font-size:11.5px;color:#475569;" class="mono">
      <div><strong>Emissão</strong></div>
      <div>${escapeHtml(documentData.date)}</div>
    </div>
  </header>

  <h1>${escapeHtml(documentData.title)}</h1>
  ${documentData.subtitle ? `<p class="subtitle">${escapeHtml(documentData.subtitle)}</p>` : ''}

  <div class="info-grid">
    <div class="info-cell span-2">
      <div class="info-label">Paciente</div>
      <div class="info-value">${escapeHtml(patient.name)}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">CPF</div>
      <div class="info-value mono">${escapeHtml(patient.cpf || '—')}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Data de Nascimento</div>
      <div class="info-value mono">${escapeHtml(formatDateBr(patient.birthDate))}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Sexo</div>
      <div class="info-value">${escapeHtml(patient.gender || '—')}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Convênio</div>
      <div class="info-value">${escapeHtml(patient.insurance || '—')}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Telefone</div>
      <div class="info-value mono">${escapeHtml(patient.phone || '—')}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Profissão</div>
      <div class="info-value">${escapeHtml(patient.profession || '—')}</div>
    </div>
    <div class="info-cell">
      <div class="info-label">Cadastro</div>
      <div class="info-value mono">${escapeHtml(formatDateBr(patient.createdAt))}</div>
    </div>
    ${
      patient.address
        ? `<div class="info-cell span-3"><div class="info-label">Endereço</div><div class="info-value">${escapeHtml(patient.address)}</div></div>`
        : ''
    }
    <div class="info-cell span-3">
      <div class="info-label">Hipótese / Diagnóstico Clínico</div>
      <div class="info-value">${escapeHtml(patient.diagnosis || 'Avaliação fisioterapêutica inicial')}</div>
    </div>
  </div>

  <div class="kpi-strip">
    <div>
      <div class="kpi-val mono">${sortedAnamneses.length}</div>
      <div class="kpi-lbl">Anamneses</div>
    </div>
    <div>
      <div class="kpi-val mono">${sortedEvolutions.length}</div>
      <div class="kpi-lbl">Evoluções</div>
    </div>
    <div>
      <div class="kpi-val mono">${escapeHtml(evaSummaryText)}</div>
      <div class="kpi-lbl">Trajetória da Dor (EVA)</div>
    </div>
    <div>
      <div class="kpi-val mono">${escapeHtml(lastVisitDate)}</div>
      <div class="kpi-lbl">Último Atendimento</div>
    </div>
  </div>

  <section>
    <h2>1. Histórico Consolidado de Anamnese</h2>
    ${anamnesesHtml}
  </section>

  <section>
    <h2>2. Histórico Consolidado de Evoluções Clínicas</h2>
    ${evolutionsTableHtml}
    ${evolutionsListHtml}
  </section>

  ${ndiHtml}

  <div class="signatures">
    <div class="sig-col">
      ${signatureHtml}
      <div class="sig-line">${escapeHtml(documentData.signatureLabel || patient.name)}</div>
    </div>
    <div class="sig-col">
      <div class="sig-line">${escapeHtml(professional.name)} · ${escapeHtml(professional.crefito)}</div>
    </div>
  </div>
</body>
</html>`;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({
  documentData,
  professional,
  onClose,
}) => {
  if (!documentData) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    let html = '';

    if (documentData.patientSummary) {
      html = buildSummaryDownloadHtml(documentData.patientSummary, documentData, professional);
    } else {
      const sectionsHtml = documentData.sections
        .map((sec) => {
          const listHtml = sec.items
            ? `<ul>${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
            : '';
          const textHtml = sec.text
            ? `<p style="white-space:pre-line;">${escapeHtml(sec.text)}</p>`
            : '';
          return `<section style="margin-bottom:20px;"><h3 style="font-size:14px;color:#425a08;border-bottom:1px solid #e2e8f0;padding-bottom:6px;margin-bottom:10px;">${escapeHtml(sec.heading)}</h3>${textHtml}${listHtml}</section>`;
        })
        .join('');

      const signatureHtml = documentData.signatureDataUrl
        ? `<div style="margin-top:32px;text-align:center;">
             <img src="${documentData.signatureDataUrl}" alt="Assinatura" style="max-height:90px;margin:0 auto 6px;display:block;" />
             <div style="width:260px;border-top:1px solid #334155;margin:0 auto;padding-top:6px;font-size:12px;color:#475569;">${escapeHtml(documentData.signatureLabel || 'Assinatura do Paciente')}</div>
           </div>`
        : '';

      html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(documentData.title)} — ${escapeHtml(professional.clinicName)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 780px; margin: 32px auto; padding: 0 24px; line-height: 1.6; }
  header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #425a08; padding-bottom: 16px; margin-bottom: 24px; }
  ul { padding-left: 20px; margin: 8px 0; }
  li { margin-bottom: 6px; font-size: 14px; }
  p { font-size: 14px; margin: 6px 0; }
</style>
</head>
<body>
  <header>
    <div>
      <strong style="font-size:18px;color:#425a08;">${escapeHtml(professional.clinicName)}</strong><br />
      <span style="font-size:13px;color:#475569;">${escapeHtml(professional.name)} · ${escapeHtml(professional.crefito)}</span><br />
      <span style="font-size:12px;color:#64748b;">${escapeHtml(professional.specialty)}${professional.phone ? ' · ' + escapeHtml(professional.phone) : ''}</span>
    </div>
    <div style="text-align:right;font-size:12px;color:#475569;">
      Data: ${escapeHtml(documentData.date)}
    </div>
  </header>
  <h1 style="font-size:20px;margin:0 0 6px;">${escapeHtml(documentData.title)}</h1>
  ${documentData.subtitle ? `<p style="color:#475569;margin-top:0;margin-bottom:16px;">${escapeHtml(documentData.subtitle)}</p>` : ''}
  ${
    documentData.patientName
      ? `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px 16px;margin-bottom:20px;font-size:13px;">
           <strong>Paciente:</strong> ${escapeHtml(documentData.patientName)}
           ${documentData.patientCpf ? ` &nbsp;·&nbsp; <strong>CPF:</strong> ${escapeHtml(documentData.patientCpf)}` : ''}
         </div>`
      : ''
  }
  ${sectionsHtml}
  ${signatureHtml}
</body>
</html>`;
    }

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const baseName = documentData.patientName
      ? `${documentData.title}-${documentData.patientName}`
      : documentData.title;
    a.download = `${baseName.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const summary = documentData.patientSummary;
  const summaryMetrics = summary ? computeSummaryMetrics(summary) : null;

  return (
    <div className="print-modal-root fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
      <div className="print-modal-shell w-full max-w-4xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Modal Action Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-4 px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {summary ? 'Resumo Clínico Consolidado — Impressão' : 'Pré-visualização do Documento Clínico'}
            </h3>
            <p className="text-xs text-slate-500">
              Use &ldquo;Imprimir / Salvar PDF&rdquo; para gerar o PDF oficial ou baixe o arquivo HTML.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" />
              Baixar Documento
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0"
            >
              <Printer className="w-4 h-4" />
              Imprimir / Salvar PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pré-visualização"
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Content */}
        <div className="print-modal-body overflow-y-auto p-6 sm:p-8 bg-white">
          <div
            id="fisioterapy-print-area"
            className={`bg-white text-slate-900 mx-auto ${summary ? 'max-w-3xl' : 'max-w-2xl'}`}
          >
            {/* Institutional Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b-2 border-emerald-800">
              <div>
                <p className="text-lg font-bold text-emerald-900 tracking-tight">
                  {professional.clinicName}
                </p>
                <p className="text-sm font-medium text-slate-700 mt-0.5">
                  {professional.name} · {professional.crefito}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {professional.specialty}
                  {professional.phone ? ` · ${professional.phone}` : ''}
                </p>
              </div>
              <div className="text-xs text-slate-500 sm:text-right tabular-nums">
                <p className="font-medium text-slate-700">Emissão</p>
                <p>{documentData.date}</p>
              </div>
            </div>

            {/* Document Title */}
            <div className="mt-5">
              <h1 className="text-xl font-bold text-slate-900">{documentData.title}</h1>
              {documentData.subtitle && (
                <p className="text-sm text-slate-600 mt-0.5">{documentData.subtitle}</p>
              )}
            </div>

            {summary && summaryMetrics ? (
              <div className="mt-5 space-y-6">
                {/* Consolidated Patient Identification Grid */}
                <div className="print-avoid-break rounded-lg bg-slate-50 border border-slate-200 p-4">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs">
                    <div className="col-span-2">
                      <span className="block text-slate-500">Paciente</span>
                      <span className="font-semibold text-sm text-slate-900">
                        {summary.patient.name}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">CPF</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {summary.patient.cpf || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Nascimento</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {formatDateBr(summary.patient.birthDate)}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Sexo</span>
                      <span className="font-medium text-slate-900">
                        {summary.patient.gender || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Convênio</span>
                      <span className="font-medium text-slate-900">
                        {summary.patient.insurance || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Telefone</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {summary.patient.phone || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Profissão</span>
                      <span className="font-medium text-slate-900">
                        {summary.patient.profession || '—'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-slate-500">Cadastro</span>
                      <span className="font-medium text-slate-900 tabular-nums">
                        {formatDateBr(summary.patient.createdAt)}
                      </span>
                    </div>
                    {summary.patient.address && (
                      <div className="col-span-2 sm:col-span-3">
                        <span className="block text-slate-500">Endereço</span>
                        <span className="font-medium text-slate-900">
                          {summary.patient.address}
                        </span>
                      </div>
                    )}
                    <div className="col-span-2 sm:col-span-3 pt-2 border-t border-slate-200">
                      <span className="block text-slate-500">Hipótese / Diagnóstico Clínico</span>
                      <span className="font-semibold text-emerald-900">
                        {summary.patient.diagnosis || 'Avaliação fisioterapêutica inicial'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Consolidated Metrics Strip */}
                <div className="print-avoid-break grid grid-cols-2 sm:grid-cols-4 gap-4 py-3 border-y border-slate-200 tabular-nums">
                  <div>
                    <span className="block text-base font-bold text-slate-900">
                      {summaryMetrics.sortedAnamneses.length}
                    </span>
                    <span className="text-xs text-slate-500">Anamneses</span>
                  </div>
                  <div>
                    <span className="block text-base font-bold text-slate-900">
                      {summaryMetrics.sortedEvolutions.length}
                    </span>
                    <span className="text-xs text-slate-500">Evoluções</span>
                  </div>
                  <div>
                    <span className="block text-base font-bold text-slate-900">
                      {summaryMetrics.firstEva !== null && summaryMetrics.latestEva !== null
                        ? `${summaryMetrics.firstEva}/10 → ${summaryMetrics.latestEva}/10`
                        : '—'}
                    </span>
                    <span className="text-xs text-slate-500">
                      Dor EVA
                      {summaryMetrics.evaDelta !== null && summaryMetrics.evaDelta !== 0
                        ? ` (${summaryMetrics.evaDelta > 0 ? `+${summaryMetrics.evaDelta}` : summaryMetrics.evaDelta} pts)`
                        : ''}
                    </span>
                  </div>
                  <div>
                    <span className="block text-base font-bold text-slate-900">
                      {summaryMetrics.lastVisitDate}
                    </span>
                    <span className="text-xs text-slate-500">Último atendimento</span>
                  </div>
                </div>

                {/* Section 1: Consolidated Anamnesis History */}
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                    1. Histórico Consolidado de Anamnese
                  </h2>
                  {summaryMetrics.sortedAnamneses.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      Nenhuma ficha de anamnese registrada até a emissão deste resumo.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {summaryMetrics.sortedAnamneses.map((ana, index) => {
                        const clinicalFields: [string, string][] = [
                          ['Queixa Principal', ana.chiefComplaint],
                          ['História da Moléstia Atual (HMA)', ana.hma],
                          ['Antecedentes Pessoais / Cirúrgicos', ana.pastHistory],
                          ['Medicações em Uso', ana.medications],
                          ['Inspeção', ana.inspection],
                          ['Palpação', ana.palpation],
                          ['Amplitude de Movimento (ADM)', ana.rom],
                          ['Força Muscular', ana.muscleStrength],
                          ['Testes Especiais', ana.specialTests],
                          ['Avaliação Funcional', ana.functionalAssessment],
                          ['Diagnóstico Fisioterapêutico', ana.physioDiagnosis],
                          ['Objetivos do Tratamento', ana.treatmentGoals],
                        ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

                        return (
                          <div
                            key={ana.id}
                            className="print-avoid-break rounded-lg border border-slate-200 overflow-hidden"
                          >
                            <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-slate-900">
                                Avaliação #{summaryMetrics.sortedAnamneses.length - index} ·{' '}
                                <span className="tabular-nums">{formatDateBr(ana.date)}</span>
                              </span>
                              <span className="font-mono tabular-nums text-emerald-900 font-medium">
                                EVA Inicial: {ana.painEva}/10
                              </span>
                            </div>
                            <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 text-xs">
                              {clinicalFields.length === 0 ? (
                                <p className="text-slate-500 italic sm:col-span-2">
                                  Sem campos clínicos adicionais preenchidos.
                                </p>
                              ) : (
                                clinicalFields.map(([label, val]) => (
                                  <div key={label}>
                                    <span className="block font-semibold text-slate-500">
                                      {label}
                                    </span>
                                    <p className="text-slate-800 whitespace-pre-line leading-relaxed mt-0.5">
                                      {val}
                                    </p>
                                  </div>
                                ))
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Section 2: Consolidated Clinical Evolutions */}
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                    2. Histórico Consolidado de Evoluções Clínicas
                  </h2>

                  {summaryMetrics.sortedEvolutions.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      Nenhuma evolução de sessão registrada até a emissão deste resumo.
                    </p>
                  ) : (
                    <>
                      {/* Compact EVA Trajectory Table */}
                      <div className="print-avoid-break overflow-x-auto">
                        <table className="w-full text-xs border-collapse border border-slate-200">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600">
                              <th className="border border-slate-200 px-2.5 py-1.5 text-left font-semibold">
                                Sessão
                              </th>
                              <th className="border border-slate-200 px-2.5 py-1.5 text-left font-semibold">
                                Data
                              </th>
                              <th className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">
                                EVA Pré
                              </th>
                              <th className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">
                                EVA Pós
                              </th>
                              <th className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">
                                Variação
                              </th>
                            </tr>
                          </thead>
                          <tbody className="tabular-nums">
                            {summaryMetrics.sortedEvolutions.map((ev) => {
                              const diff = ev.evaAfter - ev.evaBefore;
                              return (
                                <tr key={`tbl-${ev.id}`} className="text-slate-800">
                                  <td className="border border-slate-200 px-2.5 py-1.5 font-medium">
                                    #{ev.sessionNumber}
                                  </td>
                                  <td className="border border-slate-200 px-2.5 py-1.5">
                                    {formatDateBr(ev.date)}
                                  </td>
                                  <td className="border border-slate-200 px-2.5 py-1.5 text-right font-mono">
                                    {ev.evaBefore}/10
                                  </td>
                                  <td className="border border-slate-200 px-2.5 py-1.5 text-right font-mono">
                                    {ev.evaAfter}/10
                                  </td>
                                  <td
                                    className={`border border-slate-200 px-2.5 py-1.5 text-right font-mono font-medium ${
                                      diff < 0
                                        ? 'text-emerald-800'
                                        : diff > 0
                                          ? 'text-red-700'
                                          : 'text-slate-600'
                                    }`}
                                  >
                                    {diff === 0 ? '0' : diff > 0 ? `+${diff}` : `${diff}`}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      {/* Chronological Detailed Session Records */}
                      <div className="space-y-2.5">
                        {summaryMetrics.sortedEvolutions.map((ev) => (
                          <div
                            key={ev.id}
                            className="print-avoid-break rounded-lg border border-slate-200 overflow-hidden"
                          >
                            <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-slate-900">
                                Sessão #{ev.sessionNumber} ·{' '}
                                <span className="tabular-nums">{formatDateBr(ev.date)}</span>
                              </span>
                              <span className="font-mono tabular-nums text-slate-700">
                                EVA {ev.evaBefore}/10 → {ev.evaAfter}/10
                              </span>
                            </div>
                            <div className="p-3.5 space-y-1.5 text-xs text-slate-800 leading-relaxed">
                              {ev.subjective && (
                                <p>
                                  <strong className="text-slate-900">Relato subjetivo:</strong>{' '}
                                  {ev.subjective}
                                </p>
                              )}
                              <p>
                                <strong className="text-slate-900">Condutas / Procedimentos:</strong>{' '}
                                {ev.procedures}
                              </p>
                              {ev.response && (
                                <p>
                                  <strong className="text-slate-900">Resposta clínica:</strong>{' '}
                                  {ev.response}
                                </p>
                              )}
                              {ev.nextPlan && (
                                <p>
                                  <strong className="text-slate-900">Plano próxima sessão:</strong>{' '}
                                  {ev.nextPlan}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                </section>

                {/* Optional NDI Evaluations Table */}
                {summary.ndiResults && summary.ndiResults.length > 0 && (
                  <section className="print-avoid-break space-y-2.5">
                    <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                      3. Avaliações Complementares (Escala NDI)
                    </h2>
                    <table className="w-full text-xs border-collapse border border-slate-200 tabular-nums">
                      <thead>
                        <tr className="bg-slate-50 text-slate-600">
                          <th className="border border-slate-200 px-2.5 py-1.5 text-left font-semibold">
                            Data
                          </th>
                          <th className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">
                            Pontuação
                          </th>
                          <th className="border border-slate-200 px-2.5 py-1.5 text-right font-semibold">
                            Percentual
                          </th>
                          <th className="border border-slate-200 px-2.5 py-1.5 text-left font-semibold">
                            Classificação
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {summary.ndiResults.map((ndi) => (
                          <tr key={ndi.id} className="text-slate-800">
                            <td className="border border-slate-200 px-2.5 py-1.5">
                              {formatDateBr(ndi.date)}
                            </td>
                            <td className="border border-slate-200 px-2.5 py-1.5 text-right font-mono">
                              {ndi.score}/{ndi.maxScore}
                            </td>
                            <td className="border border-slate-200 px-2.5 py-1.5 text-right font-mono">
                              {ndi.percentage}%
                            </td>
                            <td className="border border-slate-200 px-2.5 py-1.5">
                              {ndi.classification}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </section>
                )}
              </div>
            ) : (
              <>
                {documentData.patientName && (
                  <div className="mt-5 px-4 py-3 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700 flex flex-wrap gap-x-6 gap-y-1">
                    <span>
                      <strong className="font-semibold text-slate-900">Paciente:</strong>{' '}
                      {documentData.patientName}
                    </span>
                    {documentData.patientCpf && (
                      <span className="tabular-nums">
                        <strong className="font-semibold text-slate-900">CPF:</strong>{' '}
                        {documentData.patientCpf}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-6 space-y-6">
                  {documentData.sections.map((section, idx) => (
                    <div key={idx} className="print-avoid-break space-y-2">
                      <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                        {section.heading}
                      </h2>
                      {section.text && (
                        <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {section.text}
                        </p>
                      )}
                      {section.items && section.items.length > 0 && (
                        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
                          {section.items.map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Signature Footer */}
            <div className="print-avoid-break mt-10 pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8">
              {documentData.signatureDataUrl ? (
                <div className="flex flex-col items-center">
                  <img
                    src={documentData.signatureDataUrl}
                    alt="Assinatura digital do paciente"
                    className="h-20 object-contain mb-1"
                  />
                  <div className="w-full max-w-[240px] border-t border-slate-400 pt-1.5 text-center text-xs text-slate-600">
                    {documentData.signatureLabel || documentData.patientName || 'Assinatura do Paciente'}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-end">
                  <div className="w-full max-w-[240px] border-t border-slate-400 pt-1.5 text-center text-xs text-slate-600">
                    {documentData.patientName || 'Assinatura do Paciente'}
                  </div>
                </div>
              )}
              <div className="flex flex-col items-center justify-end">
                <div className="w-full max-w-[240px] border-t border-slate-400 pt-1.5 text-center text-xs text-slate-600">
                  {professional.name} · {professional.crefito}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
