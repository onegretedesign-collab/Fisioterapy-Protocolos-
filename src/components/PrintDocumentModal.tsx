import React, { useState } from 'react';
import { Download, Printer, X } from 'lucide-react';
import { PrintableDocument, ProfessionalProfile } from '../types';
import {
  computeSummaryMetrics,
  downloadPdfDocument,
  formatDateBr,
  triggerPrintDocument,
} from '../utils/documentExport';
import { sanitizeSignatureDataUrl } from '../utils/sanitize';

interface PrintDocumentModalProps {
  documentData: PrintableDocument | null;
  professional: ProfessionalProfile;
  onClose: () => void;
  onNotify?: (msg: string) => void;
}

export const PrintDocumentModal: React.FC<PrintDocumentModalProps> = ({
  documentData,
  professional,
  onClose,
  onNotify,
}) => {
  const [isSavingPdf, setIsSavingPdf] = useState(false);

  if (!documentData) return null;

  const handlePrint = () => {
    const result = triggerPrintDocument(documentData, professional);
    if (result === 'opened_tab') {
      onNotify?.('Documento aberto em nova aba para impressão.');
    }
  };

  const handleDownloadPdf = () => {
    setIsSavingPdf(true);
    try {
      downloadPdfDocument(documentData, professional);
      onNotify?.('Arquivo PDF salvo com sucesso.');
    } catch {
      onNotify?.('Não foi possível gerar o PDF. Use o botão Imprimir para salvar em PDF.');
    } finally {
      setIsSavingPdf(false);
    }
  };

  const summary = documentData.patientSummary;
  const summaryMetrics = summary ? computeSummaryMetrics(summary) : null;
  const safeSignatureUrl = sanitizeSignatureDataUrl(documentData.signatureDataUrl);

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
              Clique em &ldquo;Imprimir&rdquo; para abrir a tela de impressão ou em &ldquo;Salvar PDF&rdquo; para baixar o arquivo PDF.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={isSavingPdf}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isSavingPdf ? 'Gerando PDF...' : 'Salvar PDF'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar pré-visualização"
              className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer"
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

                {/* Section 2: Consolidated Clinical Protocols */}
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                    2. Protocolos Clínicos por Atendimento ({summaryMetrics.sortedProtocols.length})
                  </h2>
                  {summaryMetrics.sortedProtocols.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">
                      Nenhum protocolo clínico registrado até a emissão deste resumo.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {summaryMetrics.sortedProtocols.map((rec) => {
                        const protocolFields: [string, string][] = [
                          ['Objetivos', rec.objectives],
                          ['Analgesia e Recursos', rec.resources],
                          ['Cinesioterapia e Técnicas', rec.kinesiotherapy],
                          ['Precauções', rec.precautions],
                          ['Critérios de Progressão', rec.progressionCriteria],
                          ['Observações do Atendimento', rec.sessionNotes],
                        ].filter(([, val]) => Boolean(val && val.trim())) as [string, string][];

                        return (
                          <div
                            key={rec.id}
                            className="print-avoid-break rounded-lg border border-slate-200 overflow-hidden"
                          >
                            <div className="px-3.5 py-2 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-slate-900">
                                Sessão #{rec.sessionNumber} — {rec.protocolName}
                              </span>
                              <span className="font-mono tabular-nums text-slate-600">
                                {formatDateBr(rec.date)} · {rec.region} · {rec.phaseLabel}
                              </span>
                            </div>
                            <div className="p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2.5 text-xs">
                              {protocolFields.length === 0 ? (
                                <p className="text-slate-500 italic sm:col-span-2">
                                  Sem detalhes adicionais preenchidos.
                                </p>
                              ) : (
                                protocolFields.map(([label, val]) => (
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

                {/* Section 3: Consolidated Clinical Evolutions */}
                <section className="space-y-3">
                  <h2 className="text-sm font-semibold text-emerald-900 pb-1.5 border-b border-slate-200">
                    3. Histórico Consolidado de Evoluções Clínicas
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
                      4. Avaliações Complementares (Escala NDI)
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
              {safeSignatureUrl ? (
                <div className="flex flex-col items-center">
                  <img
                    src={safeSignatureUrl}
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
