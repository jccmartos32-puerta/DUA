import React, { useState } from 'react';
import { FormData, EducationalStage, PrimaryCycle } from '../types';
import { EDUCATIONAL_STAGES, PRIMARY_CYCLES, SUBJECTS, DIVERSITY_PROFILES } from '../constants';

interface FormProps {
  onSubmit: (data: FormData) => void;
  isLoading: boolean;
}

const Form: React.FC<FormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<FormData>({
    stage: EducationalStage.PRIMARIA,
    cycle: PrimaryCycle.SEGUNDO,
    subject: SUBJECTS[0],
    fixedObjective: 'Comprender la estructura temporal de un relato y su intención comunicativa.',
    duration: 5,
    theme: 'Los Ecosistemas Locales de Jaén',
    diversityProfiles: [DIVERSITY_PROFILES[0], DIVERSITY_PROFILES[1], DIVERSITY_PROFILES[2]],
  });

  const handleDiversityChange = (profile: typeof DIVERSITY_PROFILES[0]) => {
    setFormData((prev) => {
      const newProfiles = prev.diversityProfiles.includes(profile)
        ? prev.diversityProfiles.filter((p) => p !== profile)
        : [...prev.diversityProfiles, profile];
      return { ...prev, diversityProfiles: newProfiles };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 p-4 sm:p-6 md:p-8">
      <div>
        <h2 className="text-lg font-semibold leading-7 text-gray-900">1. Contexto Educativo</h2>
        <p className="mt-1 text-sm text-gray-600">Define la base de tu Situación de Aprendizaje.</p>
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label htmlFor="stage" className="block text-sm font-medium leading-6 text-gray-900">Etapa</label>
            <select
              id="stage" name="stage" value={formData.stage}
              onChange={(e) => setFormData({ ...formData, stage: e.target.value as EducationalStage, cycle: e.target.value === EducationalStage.INFANTIL ? 'Infantil' : PrimaryCycle.PRIMERO })}
              className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
            >
              {EDUCATIONAL_STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          {formData.stage === EducationalStage.PRIMARIA && (
            <div className="sm:col-span-2">
              <label htmlFor="cycle" className="block text-sm font-medium leading-6 text-gray-900">Ciclo</label>
              <select
                id="cycle" name="cycle" value={formData.cycle}
                onChange={(e) => setFormData({ ...formData, cycle: e.target.value as PrimaryCycle })}
                className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
              >
                {PRIMARY_CYCLES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}
          <div className="sm:col-span-2">
            <label htmlFor="subject" className="block text-sm font-medium leading-6 text-gray-900">Área / Materia</label>
            <select
              id="subject" name="subject" value={formData.subject}
              onChange={(e) => setFormData({ ...formData, subject: e.target.value as typeof SUBJECTS[0] })}
              className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
            >
              {SUBJECTS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold leading-7 text-gray-900">2. Contenido de la Unidad</h2>
        <p className="mt-1 text-sm text-gray-600">Establece el corazón pedagógico y el hilo conductor.</p>
        <div className="mt-6 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
            <div className="col-span-full">
                <label htmlFor="fixedObjective" className="block text-sm font-medium leading-6 text-gray-900">Objetivo Fijo (El QUÉ del aprendizaje)</label>
                <textarea id="fixedObjective" name="fixedObjective" rows={3} value={formData.fixedObjective}
                    onChange={(e) => setFormData({ ...formData, fixedObjective: e.target.value })}
                    className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
                    placeholder="El Criterio de Evaluación o Competencia Clave que no se debe flexibilizar."
                    required
                ></textarea>
            </div>
            <div className="sm:col-span-4">
                <label htmlFor="theme" className="block text-sm font-medium leading-6 text-gray-900">Temática / Título</label>
                <input type="text" id="theme" name="theme" value={formData.theme}
                    onChange={(e) => setFormData({ ...formData, theme: e.target.value })}
                    className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
                    placeholder="El hilo conductor o eje motivador de la unidad."
                    required
                />
            </div>
            <div className="sm:col-span-2">
                <label htmlFor="duration" className="block text-sm font-medium leading-6 text-gray-900">Duración (nº sesiones)</label>
                <input type="number" id="duration" name="duration" value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value, 10) })}
                    className="mt-2 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-green-600 sm:text-sm sm:leading-6"
                    min="1" max="50" required
                />
            </div>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold leading-7 text-gray-900">3. Diversidad en el Aula</h2>
        <p className="mt-1 text-sm text-gray-600">Selecciona los perfiles clave para priorizar las adaptaciones (3 a 5 recomendados).</p>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {DIVERSITY_PROFILES.map((profile) => (
                <div key={profile} className="relative flex items-start">
                    <div className="flex h-6 items-center">
                        <input
                            id={profile} name="diversity" type="checkbox"
                            checked={formData.diversityProfiles.includes(profile)}
                            onChange={() => handleDiversityChange(profile)}
                            className="h-4 w-4 rounded border-gray-300 text-green-700 focus:ring-green-600"
                        />
                    </div>
                    <div className="ml-3 text-sm leading-6">
                        <label htmlFor={profile} className="font-medium text-gray-900">{profile}</label>
                    </div>
                </div>
            ))}
        </div>
      </div>
      
      <div className="mt-10 flex items-center justify-end gap-x-6">
        <button
            type="submit"
            disabled={isLoading}
            className="rounded-md bg-green-700 px-8 py-3 text-sm font-semibold text-white shadow-sm hover:bg-green-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
            {isLoading && <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>}
            {isLoading ? 'Generando...' : 'Crear Plan DUA'}
        </button>
      </div>
    </form>
  );
};

export default Form;