import React, { useState, useCallback } from 'react';
import { FormData, LessonPlan } from './types';
import { generateLessonPlan } from './services/geminiService';
import Form from './components/Form';
import Loading from './components/Loading';
import Results from './components/Results';

type AppState = 'FORM' | 'LOADING' | 'RESULTS' | 'ERROR';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('FORM');
  const [lessonPlan, setLessonPlan] = useState<LessonPlan | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFormSubmit = useCallback(async (data: FormData) => {
    setAppState('LOADING');
    setError(null);
    setLessonPlan(null);
    try {
      const plan = await generateLessonPlan(data);
      setLessonPlan(plan);
      setAppState('RESULTS');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState('ERROR');
    }
  }, []);

  const handleReset = useCallback(() => {
    setAppState('FORM');
    setLessonPlan(null);
    setError(null);
  }, []);

  const renderContent = () => {
    switch (appState) {
      case 'LOADING':
        return <Loading />;
      case 'RESULTS':
        return lessonPlan ? <Results plan={lessonPlan} onReset={handleReset} /> : <ErrorState />;
      case 'ERROR':
        return <ErrorState />;
      case 'FORM':
      default:
        return (
            <>
                <div className="bg-white max-w-4xl mx-auto my-8 md:my-12 rounded-lg shadow-lg">
                    <div className="p-6 md:p-8 border-b border-gray-200">
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Planificador DUA: CEIP Puerta de Martos</h1>
                        <p className="mt-2 text-sm text-gray-600">Una herramienta para crear Situaciones de Aprendizaje flexibles y accesibles, alineada con la filosofía de nuestro centro: "Una escuela que educa, comparte y transforma".</p>
                    </div>
                    <Form onSubmit={handleFormSubmit} isLoading={appState === 'LOADING'} />
                </div>
                <footer className="text-center py-4 text-sm text-gray-500">
                    Desarrollado para el CEIP Puerta de Martos
                </footer>
            </>
        );
    }
  };

  const ErrorState = () => (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <div className="w-16 h-16 text-red-500 mb-6">
            <svg xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-16 h-16">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
        </div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">¡Ups! Algo ha salido mal.</h2>
        <p className="text-gray-600 max-w-md mb-4">{error || "No se pudo generar el plan. Por favor, inténtalo de nuevo."}</p>
        <button onClick={handleReset} className="rounded-md bg-green-700 px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-green-600">
            Volver al Formulario
        </button>
    </div>
  );

  return (
    <main className="min-h-screen bg-gray-100">
      {renderContent()}
    </main>
  );
};

export default App;