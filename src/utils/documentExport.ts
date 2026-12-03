import { jsPDF } from 'jspdf';
import {
  PatientSummaryPrintData,
  PrintableDocument,
  ProfessionalProfile,
} from '../types';
import { sanitizeSignatureDataUrl } from './sanitize';

export function formatDateBr(value?: string): string {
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

function makeSlugFilename(documentData: PrintableDocument, ext: string): string {
  const baseName = documentData.patientName
    ? `${documentData.title}-${documentData.patientName}`
    : documentData.title;
  const slug = baseName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `${slug || 'documento-fisioterapy'}.${ext}`;
}

export function computeSummaryMetrics(summary: PatientSummaryPrintData) {
  const sortedEvolutions = [...summary.evolutions].sort(
    (a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date)
  );
  const sortedAnamneses = [...summary.anamneses].sort((a, b) =>
    b.date.localeCompare(a.date)
  );
  const sortedProtocols = [...(summary.protocols || [])].sort(
    (a, b) => a.sessionNumber - b.sessionNumber || a.date.localeCompare(b.date)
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
    ...sortedProtocols.map((p) => p.date),
    ...sortedEvolutions.map((e) => e.date),
  ]
    .filter(Boolean)
    .sort((a, b) => b.localeCompare(a));

  return {
    sortedEvolutions,
    sortedAnamneses,
    sortedProtocols,
    firstEva,
    latestEva,
    evaDelta,
    lastVisitDate: allDates[0] ? formatDateBr(allDates[0]) : '—',
  };
}

export function buildPrintableHtml(
  documentData: PrintableDocument,
  professional: ProfessionalProfile,
  options?: { autoPrint?: boolean }
): string {
  const autoPrint = Boolean(options?.autoPrint);

  const toolbarHtml = autoPrint
    ? `<div class="print-toolbar no-print">
         <div class="toolbar-info">
           <strong>${escapeHtml(documentData.title)}</strong>
           <span>Use o botão ao lado ou Ctrl+P para imprimir ou salvar como PDF.</span>
         </div>
         <button type="button" class="toolbar-btn" onclick="window.print()">Imprimir / Salvar PDF</button>
       </div>`
    : '';

  const autoPrintScript = autoPrint
    ? `<script>
         window.addEventListener('load', function () {
           setTimeout(function () {
             try { window.focus(); window.print(); } catch (e) {}
           }, 220);
         });
       </script>`
    : '';

  const baseStyles = `
    @page { size: A4 portrait; margin: 12mm 14mm; }
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #0f172a;
      background: #ffffff;
      margin: 0;
      padding: 0;
      line-height: 1.5;
      font-size: 13px;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-toolbar {
      position: sticky;
      top: 0;
      z-index: 20;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 12px 24px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
    }
    .toolbar-info { display: flex; flex-direction: column; gap: 2px; }
    .toolbar-info strong { font-size: 14px; color: #0f172a; }
    .toolbar-info span { font-size: 12px; color: #64748b; }
    .toolbar-btn {
      background: #547209;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 9px 18px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }
    .toolbar-btn:hover { background: #425a08; }
    .page-container {
      max-width: 800px;
      margin: 24px auto;
      padding: 0 24px 36px;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
      border-bottom: 2px solid #425a08;
      padding-bottom: 14px;
      margin-bottom: 18px;
    }
    h1 { font-size: 19px; margin: 0 0 4px; color: #0f172a; }
    h2 {
      font-size: 13.5px;
      color: #334707;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 5px;
      margin: 20px 0 10px;
    }
    .subtitle { color: #475569; margin: 0 0 14px; font-size: 13px; }
    .mono { font-variant-numeric: tabular-nums; font-family: ui-monospace, SFMono-Regular, monospace; font-size: 12px; }
    .patient-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 11px 14px;
      margin-bottom: 18px;
      font-size: 13px;
      display: flex;
      flex-wrap: wrap;
      gap: 8px 24px;
    }
    .info-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 8px 16px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 12px 14px;
      margin-bottom: 14px;
      break-inside: avoid;
    }
    .info-cell.span-2 { grid-column: span 2; }
    .info-cell.span-3 { grid-column: span 3; }
    .info-label { font-size: 11px; color: #64748b; }
    .info-value { font-size: 12.5px; color: #0f172a; font-weight: 500; }
    .kpi-strip {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      border-top: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
      padding: 10px 0;
      margin-bottom: 18px;
      break-inside: avoid;
    }
    .kpi-val { font-size: 15px; font-weight: 700; color: #0f172a; }
    .kpi-lbl { font-size: 11px; color: #64748b; }
    .record-box {
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      margin-bottom: 10px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .record-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      background: #f8fafc;
      border-bottom: 1px solid #e2e8f0;
      padding: 7px 12px;
      font-size: 12.5px;
    }
    .field-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px 16px;
      padding: 10px 12px;
    }
    .field-label { font-size: 11px; color: #64748b; font-weight: 600; }
    .field-val { font-size: 12.5px; color: #1e293b; white-space: pre-line; }
    .evo-body { padding: 8px 12px; }
    .evo-body p { margin: 4px 0; font-size: 12.5px; color: #1e293b; white-space: pre-line; }
    .evo-table { width: 100%; border-collapse: collapse; margin-bottom: 12px; font-size: 12px; break-inside: avoid; }
    .evo-table th, .evo-table td { border: 1px solid #e2e8f0; padding: 6px 8px; text-align: left; }
    .evo-table th { background: #f8fafc; color: #475569; font-weight: 600; }
    .empty-note { font-size: 12.5px; color: #64748b; font-style: italic; margin: 6px 0; }
    .std-section { margin-bottom: 18px; break-inside: avoid; }
    .std-section ul { padding-left: 20px; margin: 8px 0; }
    .std-section li { margin-bottom: 5px; font-size: 13px; color: #1e293b; }
    .std-section p { font-size: 13px; margin: 6px 0; color: #1e293b; white-space: pre-line; }
    .signatures {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #e2e8f0;
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .sig-col { text-align: center; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; }
    .sig-img { max-height: 76px; margin-bottom: 6px; display: block; object-fit: contain; }
    .sig-line { border-top: 1px solid #475569; padding-top: 6px; font-size: 11.5px; color: #475569; width: 230px; }
    @media print {
      .no-print { display: none !important; }
      .page-container { margin: 0; padding: 0; max-width: none; }
    }
  `;

  const headerHtml = `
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
  `;

  const safeSignatureUrl = sanitizeSignatureDataUrl(documentData.signatureDataUrl);
  const signatureImgHtml = safeSignatureUrl
    ? `<img src="${escapeHtml(safeSignatureUrl)}" alt="Assinatura digital do paciente" class="sig-img" />`
    : '';

  const signaturesHtml = `
    <div class="signatures">
      <div class="sig-col">
        ${signatureImgHtml}
        <div class="sig-line">${escapeHtml(documentData.signatureLabel || documentData.patientName || 'Assinatura do Paciente')}</div>
      </div>
      <div class="sig-col">
        <div class="sig-line">${escapeHtml(professional.name)} · ${escapeHtml(professional.crefito)}</div>
      </div>
    </div>
  `;

  let bodyInnerHtml = '';

  if (documentData.patientSummary) {
    const summary = documentData.patientSummary;
    const { patient } = summary;
    const {
      sortedAnamneses,
      sortedProtocols,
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
              : ''
          }`
        : '—';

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

    const protocolsListHtml =
      sortedProtocols.length === 0
        ? `<p class="empty-note">Nenhum protocolo clínico de atendimento registrado até a emissão deste resumo.</p>`
        : sortedProtocols
            .map((rec) => {
              const detailRows = [
                ['Objetivos', rec.objectives],
                ['Analgesia e Recursos', rec.resources],
                ['Cinesioterapia e Técnicas', rec.kinesiotherapy],
                ['Precauções', rec.precautions],
                ['Critérios de Progressão', rec.progressionCriteria],
                ['Observações do Atendimento', rec.sessionNotes],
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
                    <strong>Sessão #${rec.sessionNumber} — ${escapeHtml(rec.protocolName)}</strong>
                    <span class="mono">${escapeHtml(formatDateBr(rec.date))} · ${escapeHtml(rec.region)} · ${escapeHtml(rec.phaseLabel)}</span>
                  </div>
                  <div class="field-grid">${gridItems || '<p class="empty-note">Sem detalhes adicionais registrados.</p>'}</div>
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
            <h2>4. Avaliações Complementares (Escala NDI)</h2>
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

    bodyInnerHtml = `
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
          <div class="kpi-val mono">${sortedProtocols.length} / ${sortedEvolutions.length}</div>
          <div class="kpi-lbl">Protocolos / Evoluções</div>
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
        <h2>2. Protocolos Clínicos por Atendimento (${sortedProtocols.length})</h2>
        ${protocolsListHtml}
      </section>

      <section>
        <h2>3. Histórico Consolidado de Evoluções Clínicas</h2>
        ${evolutionsTableHtml}
        ${evolutionsListHtml}
      </section>

      ${ndiHtml}
    `;
  } else {
    const patientBoxHtml = documentData.patientName
      ? `<div class="patient-box">
           <span><strong>Paciente:</strong> ${escapeHtml(documentData.patientName)}</span>
           ${
             documentData.patientCpf
               ? `<span class="mono"><strong>CPF:</strong> ${escapeHtml(documentData.patientCpf)}</span>`
               : ''
           }
         </div>`
      : '';

    const sectionsHtml = documentData.sections
      .map((sec) => {
        const listHtml =
          sec.items && sec.items.length > 0
            ? `<ul>${sec.items.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
            : '';
        const textHtml = sec.text ? `<p>${escapeHtml(sec.text)}</p>` : '';
        return `<section class="std-section"><h2>${escapeHtml(sec.heading)}</h2>${textHtml}${listHtml}</section>`;
      })
      .join('');

    bodyInnerHtml = `${patientBoxHtml}${sectionsHtml}`;
  }

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(documentData.title)} — ${escapeHtml(professional.clinicName)}</title>
<style>${baseStyles}</style>
</head>
<body>
  ${toolbarHtml}
  <div class="page-container">
    ${headerHtml}
    <h1>${escapeHtml(documentData.title)}</h1>
    ${documentData.subtitle ? `<p class="subtitle">${escapeHtml(documentData.subtitle)}</p>` : ''}
    ${bodyInnerHtml}
    ${signaturesHtml}
  </div>
  ${autoPrintScript}
</body>
</html>`;
}

/**
 * Opens the native print dialog cleanly using a dedicated A4 print iframe.
 * If running inside a sandboxed preview iframe that silently blocks print(),
 * synchronously opens the printable HTML in a new tab that auto-triggers window.print().
 */
export function triggerPrintDocument(
  documentData: PrintableDocument,
  professional: ProfessionalProfile
): 'printed' | 'opened_tab' {
  const htmlForFrame = buildPrintableHtml(documentData, professional, { autoPrint: false });
  let beforePrintFired = false;
  let frameInvoked = false;

  // Attempt 1: Dedicated off-screen A4 iframe (clean pagination, zero UI chrome)
  try {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.style.position = 'fixed';
    iframe.style.left = '-9999px';
    iframe.style.top = '0';
    iframe.style.width = '210mm';
    iframe.style.height = '297mm';
    iframe.style.opacity = '0';
    iframe.style.pointerEvents = 'none';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const frameDoc = iframe.contentDocument;
    const frameWin = iframe.contentWindow;

    if (frameDoc && frameWin) {
      frameDoc.open();
      frameDoc.write(htmlForFrame);
      frameDoc.close();

      frameWin.addEventListener(
        'beforeprint',
        () => {
          beforePrintFired = true;
        },
        { once: true }
      );

      const start = performance.now();
      frameWin.focus();
      frameWin.print();
      frameInvoked = true;
      const elapsed = performance.now() - start;

      // On desktop browsers, a real print dialog either fires beforeprint or blocks briefly
      if (elapsed > 150) {
        beforePrintFired = true;
      }

      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 2000);
    } else if (iframe.parentNode) {
      iframe.parentNode.removeChild(iframe);
    }
  } catch {
    beforePrintFired = false;
    frameInvoked = false;
  }

  // Attempt 2: If embedded in an iframe that blocks print(), synchronously open a
  // clean non-sandboxed printable tab via anchor navigation (respects gesture & no window.open)
  if (!beforePrintFired) {
    const isEmbedded = (() => {
      try {
        return window.self !== window.top;
      } catch {
        return true;
      }
    })();

    if (isEmbedded) {
      const autoPrintHtml = buildPrintableHtml(documentData, professional, { autoPrint: true });
      const blob = new Blob([autoPrintHtml], { type: 'text/html;charset=utf-8' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60_000);
      return 'opened_tab';
    }

    // Standalone tab fallback only if iframe print failed to execute
    if (!frameInvoked) {
      try {
        window.print();
      } catch {
        // Ignore
      }
    }
  }

  return 'printed';
}

/**
 * Generates and downloads a real multi-page A4 PDF file directly in the browser via jsPDF.
 */
export function downloadPdfDocument(
  documentData: PrintableDocument,
  professional: ProfessionalProfile
): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 16;
  const contentWidth = pageWidth - marginX * 2;
  const maxY = pageHeight - 18;
  let y = 16;

  const OLIVE_DARK: [number, number, number] = [51, 71, 7];
  const OLIVE_MID: [number, number, number] = [84, 114, 9];
  const SLATE_900: [number, number, number] = [15, 23, 42];
  const SLATE_600: [number, number, number] = [71, 85, 105];
  const SLATE_400: [number, number, number] = [148, 163, 184];
  const BORDER_LIGHT: [number, number, number] = [226, 232, 240];
  const BG_SOFT: [number, number, number] = [248, 250, 252];

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > maxY) {
      doc.addPage();
      y = 16;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(12);
    y += 2;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(...OLIVE_DARK);
    doc.text(title, marginX, y);
    y += 1.8;
    doc.setDrawColor(...BORDER_LIGHT);
    doc.setLineWidth(0.3);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 5;
  };

  const drawWrappedText = (
    text: string,
    options?: {
      indent?: number;
      fontSize?: number;
      bold?: boolean;
      color?: [number, number, number];
      bullet?: boolean;
    }
  ) => {
    const indent = options?.indent ?? 0;
    const fontSize = options?.fontSize ?? 9.5;
    const lineHeight = fontSize * 0.48;
    const width = contentWidth - indent - (options?.bullet ? 4 : 0);

    doc.setFont('helvetica', options?.bold ? 'bold' : 'normal');
    doc.setFontSize(fontSize);
    doc.setTextColor(...(options?.color ?? SLATE_900));

    const paragraphs = text.split('\n');
    paragraphs.forEach((para, pIdx) => {
      const trimmed = para.trim();
      if (!trimmed) {
        y += 2;
        return;
      }
      const lines = doc.splitTextToSize(trimmed, width) as string[];
      lines.forEach((line, lIdx) => {
        ensureSpace(lineHeight + 2);
        if (options?.bullet && pIdx === 0 && lIdx === 0) {
          doc.text('•', marginX + indent, y);
        }
        doc.text(line, marginX + indent + (options?.bullet ? 4 : 0), y);
        y += lineHeight;
      });
    });
    y += 1.2;
  };

  // Institutional Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...OLIVE_DARK);
  doc.text(professional.clinicName, marginX, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_600);
  doc.text(`Emissão: ${documentData.date}`, pageWidth - marginX, y, { align: 'right' });

  y += 5;
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE_900);
  doc.text(`${professional.name} · ${professional.crefito}`, marginX, y);

  y += 4.3;
  doc.setFontSize(8.5);
  doc.setTextColor(...SLATE_600);
  doc.text(
    `${professional.specialty}${professional.phone ? ` · ${professional.phone}` : ''}`,
    marginX,
    y
  );

  y += 3.5;
  doc.setDrawColor(...OLIVE_MID);
  doc.setLineWidth(0.7);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 7;

  // Document Title & Subtitle
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...SLATE_900);
  const titleLines = doc.splitTextToSize(documentData.title, contentWidth) as string[];
  titleLines.forEach((line) => {
    doc.text(line, marginX, y);
    y += 6;
  });

  if (documentData.subtitle) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...SLATE_600);
    const subLines = doc.splitTextToSize(documentData.subtitle, contentWidth) as string[];
    subLines.forEach((line) => {
      doc.text(line, marginX, y);
      y += 4.5;
    });
  }
  y += 2;

  if (documentData.patientSummary) {
    const summary = documentData.patientSummary;
    const { patient } = summary;
    const metrics = computeSummaryMetrics(summary);

    // Patient identification box
    const idLines = [
      `Paciente: ${patient.name}${patient.cpf ? `   ·   CPF: ${patient.cpf}` : ''}`,
      `Nascimento: ${formatDateBr(patient.birthDate)}   ·   Sexo: ${patient.gender || '—'}   ·   Convênio: ${patient.insurance || '—'}`,
      `Telefone: ${patient.phone || '—'}   ·   Profissão: ${patient.profession || '—'}   ·   Cadastro: ${formatDateBr(patient.createdAt)}`,
      patient.address ? `Endereço: ${patient.address}` : '',
      `Diagnóstico: ${patient.diagnosis || 'Avaliação fisioterapêutica inicial'}`,
    ].filter(Boolean);

    const wrappedIdLines: string[] = [];
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    idLines.forEach((l) => {
      const split = doc.splitTextToSize(l, contentWidth - 8) as string[];
      wrappedIdLines.push(...split);
    });

    const boxHeight = wrappedIdLines.length * 4.4 + 6;
    ensureSpace(boxHeight + 4);
    doc.setFillColor(...BG_SOFT);
    doc.setDrawColor(...BORDER_LIGHT);
    doc.setLineWidth(0.3);
    doc.roundedRect(marginX, y, contentWidth, boxHeight, 2, 2, 'FD');

    let innerY = y + 5.2;
    doc.setTextColor(...SLATE_900);
    wrappedIdLines.forEach((line, idx) => {
      doc.setFont('helvetica', idx === 0 ? 'bold' : 'normal');
      doc.text(line, marginX + 4, innerY);
      innerY += 4.4;
    });
    y += boxHeight + 4;

    // Consolidated KPI line
    const evaText =
      metrics.firstEva !== null && metrics.latestEva !== null
        ? `${metrics.firstEva}/10 -> ${metrics.latestEva}/10`
        : '—';
    drawWrappedText(
      `Resumo: ${metrics.sortedAnamneses.length} anamnese(s) · ${metrics.sortedProtocols.length} protocolo(s) · ${metrics.sortedEvolutions.length} evolução(ões) · Dor EVA: ${evaText} · Último atendimento: ${metrics.lastVisitDate}`,
      { fontSize: 8.8, bold: true, color: OLIVE_DARK }
    );

    // 1. Anamneses
    drawSectionHeading('1. Histórico Consolidado de Anamnese');
    if (metrics.sortedAnamneses.length === 0) {
      drawWrappedText('Nenhuma ficha de anamnese registrada até a emissão deste resumo.', {
        color: SLATE_600,
      });
    } else {
      metrics.sortedAnamneses.forEach((ana, index) => {
        drawWrappedText(
          `Avaliação #${metrics.sortedAnamneses.length - index} — ${formatDateBr(ana.date)} (EVA Inicial: ${ana.painEva}/10)`,
          { bold: true, color: SLATE_900, fontSize: 9.5 }
        );
        const fields: [string, string][] = [
          ['Queixa Principal', ana.chiefComplaint],
          ['HMA', ana.hma],
          ['Antecedentes', ana.pastHistory],
          ['Medicações', ana.medications],
          ['Inspeção', ana.inspection],
          ['Palpação', ana.palpation],
          ['ADM', ana.rom],
          ['Força Muscular', ana.muscleStrength],
          ['Testes Especiais', ana.specialTests],
          ['Avaliação Funcional', ana.functionalAssessment],
          ['Diagnóstico Fisioterapêutico', ana.physioDiagnosis],
          ['Objetivos', ana.treatmentGoals],
        ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

        fields.forEach(([label, val]) => {
          drawWrappedText(`${label}: ${val}`, { indent: 3, fontSize: 8.8, bullet: true });
        });
        y += 2;
      });
    }

    // 2. Protocolos Clínicos
    drawSectionHeading(`2. Protocolos Clínicos por Atendimento (${metrics.sortedProtocols.length})`);
    if (metrics.sortedProtocols.length === 0) {
      drawWrappedText('Nenhum protocolo clínico de atendimento registrado até o momento.', {
        color: SLATE_600,
      });
    } else {
      metrics.sortedProtocols.forEach((rec) => {
        drawWrappedText(
          `Sessão #${rec.sessionNumber} (${formatDateBr(rec.date)}) — ${rec.protocolName} · ${rec.region} · ${rec.phaseLabel}`,
          { bold: true, color: SLATE_900, fontSize: 9.5 }
        );
        const fields: [string, string][] = [
          ['Objetivos', rec.objectives],
          ['Analgesia e Recursos', rec.resources],
          ['Cinesioterapia e Técnicas', rec.kinesiotherapy],
          ['Precauções', rec.precautions],
          ['Critérios de Progressão', rec.progressionCriteria],
          ['Observações do Atendimento', rec.sessionNotes],
        ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

        fields.forEach(([label, val]) => {
          drawWrappedText(`${label}: ${val.replace(/\n+/g, '; ')}`, {
            indent: 3,
            fontSize: 8.8,
            bullet: true,
          });
        });
        y += 2;
      });
    }

    // 3. Evoluções
    drawSectionHeading(`3. Histórico Consolidado de Evoluções (${metrics.sortedEvolutions.length})`);
    if (metrics.sortedEvolutions.length === 0) {
      drawWrappedText('Nenhuma evolução de sessão registrada até a emissão deste resumo.', {
        color: SLATE_600,
      });
    } else {
      metrics.sortedEvolutions.forEach((ev) => {
        const diff = ev.evaAfter - ev.evaBefore;
        const diffStr = diff === 0 ? 'estável' : diff > 0 ? `+${diff}` : `${diff}`;
        drawWrappedText(
          `Sessão #${ev.sessionNumber} (${formatDateBr(ev.date)}) — EVA ${ev.evaBefore}/10 -> ${ev.evaAfter}/10 (${diffStr})`,
          { bold: true, color: SLATE_900, fontSize: 9.5 }
        );
        if (ev.subjective) {
          drawWrappedText(`Relato subjetivo: ${ev.subjective}`, {
            indent: 3,
            fontSize: 8.8,
            bullet: true,
          });
        }
        drawWrappedText(`Condutas / Procedimentos: ${ev.procedures}`, {
          indent: 3,
          fontSize: 8.8,
          bullet: true,
        });
        if (ev.response) {
          drawWrappedText(`Resposta clínica: ${ev.response}`, {
            indent: 3,
            fontSize: 8.8,
            bullet: true,
          });
        }
        if (ev.nextPlan) {
          drawWrappedText(`Plano próxima sessão: ${ev.nextPlan}`, {
            indent: 3,
            fontSize: 8.8,
            bullet: true,
          });
        }
        y += 2;
      });
    }

    // 4. NDI
    if (summary.ndiResults && summary.ndiResults.length > 0) {
      drawSectionHeading('4. Avaliações Complementares (Escala NDI)');
      summary.ndiResults.forEach((ndi) => {
        drawWrappedText(
          `${formatDateBr(ndi.date)} — Pontuação: ${ndi.score}/${ndi.maxScore} (${ndi.percentage}%) · ${ndi.classification}`,
          { indent: 2, fontSize: 9, bullet: true }
        );
      });
    }
  } else {
    // Standard clinical document
    if (documentData.patientName) {
      const patientLine = `Paciente: ${documentData.patientName}${
        documentData.patientCpf ? `   ·   CPF: ${documentData.patientCpf}` : ''
      }`;
      ensureSpace(12);
      doc.setFillColor(...BG_SOFT);
      doc.setDrawColor(...BORDER_LIGHT);
      doc.setLineWidth(0.3);
      doc.roundedRect(marginX, y, contentWidth, 9.5, 2, 2, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(...SLATE_900);
      doc.text(patientLine, marginX + 4, y + 6.2);
      y += 14;
    }

    documentData.sections.forEach((section) => {
      drawSectionHeading(section.heading);
      if (section.text) {
        drawWrappedText(section.text, { fontSize: 9.4 });
      }
      if (section.items && section.items.length > 0) {
        section.items.forEach((item) => {
          drawWrappedText(item, { indent: 2, fontSize: 9.3, bullet: true });
        });
      }
      y += 2;
    });
  }

  // Signature Footer
  ensureSpace(34);
  y += 6;
  doc.setDrawColor(...BORDER_LIGHT);
  doc.setLineWidth(0.3);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 16;

  const leftCenter = marginX + contentWidth * 0.25;
  const rightCenter = marginX + contentWidth * 0.75;
  const lineHalf = 34;

  const safePdfSignature = sanitizeSignatureDataUrl(documentData.signatureDataUrl);
  if (safePdfSignature) {
    try {
      const format = safePdfSignature.includes('image/jpeg') ? 'JPEG' : 'PNG';
      doc.addImage(safePdfSignature, format, leftCenter - 26, y - 15, 52, 14);
    } catch {
      // Ignore invalid image data URL
    }
  }

  doc.setDrawColor(...SLATE_400);
  doc.setLineWidth(0.35);
  doc.line(leftCenter - lineHalf, y, leftCenter + lineHalf, y);
  doc.line(rightCenter - lineHalf, y, rightCenter + lineHalf, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(...SLATE_600);
  doc.text(
    documentData.signatureLabel || documentData.patientName || 'Assinatura do Paciente',
    leftCenter,
    y + 4.5,
    { align: 'center' }
  );
  doc.text(`${professional.name} · ${professional.crefito}`, rightCenter, y + 4.5, {
    align: 'center',
  });

  // Page numbering footer
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...SLATE_400);
    doc.text(
      `${professional.clinicName} · Página ${p} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  doc.save(makeSlugFilename(documentData, 'pdf'));
}
