import React, { useState } from 'react';
import { LessonPlan, Activity, Rubric, Resource, BarrierDetector, CoTeaching, UdlOption } from '../types';
import { BookOpenIcon } from './icons/BookOpenIcon';
import { ClipboardCheckIcon } from './icons/ClipboardCheckIcon';
import { DownloadIcon } from './icons/DownloadIcon';

declare global {
  interface Window {
    jspdf: any;
    html2canvas: any;
  }
}

const UdlPrincipleCard: React.FC<{ title: string; options: UdlOption }> = ({ title, options }) => (
    <div className="udl-principle-card flex flex-col space-y-2">
        <h4 className="font-semibold text-gray-700">{title}</h4>
        <ul className="space-y-2 text-sm">
            <li className="flex items-start"><span className="flex-shrink-0 w-20 text-green-700 font-medium">Andamiaje:</span> <span className="text-gray-600">{options.andamiaje}</span></li>
            <li className="flex items-start"><span className="flex-shrink-0 w-20 text-green-600 font-medium">Base:</span> <span className="text-gray-600">{options.base}</span></li>
            <li className="flex items-start"><span className="flex-shrink-0 w-20 text-purple-600 font-medium">Reto:</span> <span className="text-gray-600">{options.reto}</span></li>
        </ul>
    </div>
);


const Section: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="udl-section bg-white p-6 rounded-lg shadow-md mb-8">
        <div className="flex items-center mb-4">
            <div className="w-8 h-8 mr-3 text-green-700 no-print">{icon}</div>
            <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        </div>
        <div className="section-content">{children}</div>
    </div>
);

const Results: React.FC<{ plan: LessonPlan; onReset: () => void }> = ({ plan, onReset }) => {
    const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

    const handleExportPDF = async () => {
        setIsGeneratingPdf(true);
        setNotification(null);
        const { jsPDF } = window.jspdf;
        const input = document.querySelector('.printable-area') as HTMLElement;

        if (!input) {
            setIsGeneratingPdf(false);
            setNotification({ message: 'No se pudo encontrar el contenido para exportar.', type: 'error' });
            setTimeout(() => setNotification(null), 5000);
            return;
        }

        try {
            const canvas = await window.html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                width: input.scrollWidth,
                height: input.scrollHeight,
                ignoreElements: (element) => element.classList.contains('no-print'),
                onclone: (documentClone) => {
                    // Prepara el documento clonado para un renderizado de lienzo más limpio
                    // eliminando sombras y otros efectos visuales que puedan causar problemas.
                    const clonedContent = documentClone.querySelector('.printable-area');
                    if (clonedContent) {
                        clonedContent.querySelectorAll('*').forEach((el: HTMLElement) => {
                            el.style.boxShadow = 'none';
                            el.style.textShadow = 'none';
                        });
                    }
                },
            });

            const imgData = canvas.toDataURL('image/png');
            
            const pdf = new jsPDF({
                orientation: 'p',
                unit: 'mm',
                format: 'a4',
            });
            
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            
            const ratio = canvasWidth / pdfWidth;
            const totalImageHeightInPdf = canvasHeight / ratio;
            
            let heightLeft = totalImageHeightInPdf;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalImageHeightInPdf);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position -= pdfHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, totalImageHeightInPdf);
                heightLeft -= pdfHeight;
            }
            
            pdf.save('plan-dua.pdf');
            setNotification({ message: 'PDF exportado con éxito.', type: 'success' });
        } catch (error) {
            console.error("Error generating PDF:", error);
            setNotification({ message: 'Hubo un error al generar el PDF. Por favor, inténtelo de nuevo.', type: 'error' });
        } finally {
            setIsGeneratingPdf(false);
            setTimeout(() => setNotification(null), 5000);
        }
    };
    
    return (
        <div className="p-4 sm:p-6 md:p-8">
            <div className="printable-area">
                <header className="udl-header mb-8 text-center">
                    <h1 className="text-4xl font-extrabold text-gray-900 mb-2">{plan.informativeData.title}</h1>
                    <p className="text-lg text-gray-600">{plan.informativeData.context} | {plan.informativeData.duration}</p>
                </header>
                
                <Section title="Objetivo Fijo de Aprendizaje" icon={<ClipboardCheckIcon className="w-full h-full" />}>
                    <p className="text-gray-700 italic">{plan.informativeData.objective}</p>
                </Section>

                <Section title="Actividades Multinivel" icon={<BookOpenIcon className="w-full h-full" />}>
                    {plan.activities.map((activity, index) => (
                        <div key={index} className="udl-activity-card mb-8 p-4 border border-gray-200 rounded-lg">
                            <h3 className="text-xl font-semibold text-gray-800 mb-2">{activity.title}</h3>
                            <p className="text-sm text-gray-500 mb-4"><strong>Criterio de Evaluación:</strong> {activity.evaluationCriterion}</p>
                            <div className="grid md:grid-cols-3 gap-6">
                                <UdlPrincipleCard title="I: Representación (QUÉ)" options={activity.representation} />
                                <UdlPrincipleCard title="II: Acción y Expresión (CÓMO)" options={activity.expression} />
                                <UdlPrincipleCard title="III: Implicación (POR QUÉ)" options={activity.engagement} />
                            </div>
                        </div>
                    ))}
                </Section>

                <Section title="Rúbrica de Evaluación DUA" icon={<ClipboardCheckIcon className="w-full h-full" />}>
                    <div className="overflow-x-auto">
                        <table className="udl-rubric-table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Competencia</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Iniciado</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">En Proceso</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Conseguido</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Experto</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {plan.udlRubric.criteria.map((criterion, index) => (
                                    <tr key={index}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{criterion.competency}</td>
                                        <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-500">{criterion.indicators.iniciado}</td>
                                        <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-500">{criterion.indicators.en_proceso}</td>
                                        <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-500">{criterion.indicators.conseguido}</td>
                                        <td className="px-6 py-4 whitespace-pre-wrap text-sm text-gray-500">{criterion.indicators.experto}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Section>
                
                <div className="grid md:grid-cols-3 gap-8">
                    <div className="md:col-span-2">
                        <Section title="Recursos Gratuitos" icon={<BookOpenIcon className="w-full h-full" />}>
                            {plan.resources.map((resource, index) => (
                                <div key={index} className="mb-4">
                                    <h4 className="font-semibold text-gray-700 mb-2">{resource.principle}</h4>
                                    <ul className="list-disc list-inside space-y-2">
                                        {resource.suggestions.map((s, sIndex) => (
                                            <li key={sIndex} className="text-sm text-gray-600">
                                                <a href={s.url} target="_blank" rel="noopener noreferrer" className="font-medium text-green-700 hover:underline">{s.name}</a>: {s.description}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </Section>
                    </div>
                    <div className="md:col-span-1">
                         <Section title="Co-Enseñanza" icon={<BookOpenIcon className="w-full h-full" />}>
                             <ul className="space-y-4">
                                {plan.coTeaching.suggestions.map((role, index) => (
                                    <li key={index}>
                                        <h4 className="font-semibold text-gray-700">{role.role}</h4>
                                        <p className="text-sm text-gray-600">{role.tasks}</p>
                                    </li>
                                ))}
                            </ul>
                         </Section>
                    </div>
                </div>

                <Section title="Detector de Barreras (Autoevaluación)" icon={<ClipboardCheckIcon className="w-full h-full" />}>
                    <div className="grid md:grid-cols-3 gap-6">
                        <div>
                            <h4 className="font-semibold text-gray-700 mb-2">Actitudinales</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                               {plan.barrierDetector.attitudinal.map((b, i) => <li key={i}>{b.question}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-semibold text-gray-700 mb-2">Organizativas</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                               {plan.barrierDetector.organizational.map((b, i) => <li key={i}>{b.question}</li>)}
                            </ul>
                        </div>
                         <div>
                            <h4 className="font-semibold text-gray-700 mb-2">Metodológicas</h4>
                            <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                               {plan.barrierDetector.methodological.map((b, i) => <li key={i}>{b.question}</li>)}
                            </ul>
                        </div>
                    </div>
                </Section>
            </div>

            <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 no-print">
                <button
                    onClick={onReset}
                    className="w-full sm:w-auto rounded-md bg-gray-600 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-gray-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gray-600"
                >
                    Crear Nuevo Plan
                </button>
                <button
                    onClick={handleExportPDF}
                    disabled={isGeneratingPdf}
                    className="w-full sm:w-auto flex items-center justify-center rounded-md bg-blue-700 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isGeneratingPdf ? (
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                        <DownloadIcon className="w-5 h-5 mr-2" />
                    )}
                    {isGeneratingPdf ? 'Generando...' : 'Descargar PDF'}
                </button>
                <button
                    onClick={() => window.print()}
                    className="w-full sm:w-auto rounded-md bg-green-700 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700"
                >
                    Imprimir
                </button>
            </div>

            {notification && (
                <div 
                    role="alert"
                    className={`no-print fixed bottom-5 right-5 z-50 p-4 rounded-lg shadow-lg text-white font-medium ${notification.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}
                >
                    {notification.message}
                </div>
            )}
        </div>
    );
};

export default Results;