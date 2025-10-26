import { GoogleGenAI, Type } from "@google/genai";
import { FormData, LessonPlan } from '../types';

const buildResponseSchema = () => {
  const udlOptionSchema = {
    type: Type.OBJECT,
    properties: {
      andamiaje: { type: Type.STRING, description: 'Opción de soporte y andamiaje.' },
      base: { type: Type.STRING, description: 'Opción estándar flexible para la mayoría.' },
      reto: { type: Type.STRING, description: 'Opción de profundización o reto.' },
    },
    required: ['andamiaje', 'base', 'reto'],
  };

  return {
    type: Type.OBJECT,
    properties: {
      informativeData: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          objective: { type: Type.STRING },
          duration: { type: Type.STRING },
          context: { type: Type.STRING },
        },
        required: ['title', 'objective', 'duration', 'context'],
      },
      activities: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            evaluationCriterion: { type: Type.STRING },
            representation: udlOptionSchema,
            expression: udlOptionSchema,
            engagement: udlOptionSchema,
          },
          required: ['title', 'evaluationCriterion', 'representation', 'expression', 'engagement'],
        },
      },
      udlRubric: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          criteria: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                competency: { type: Type.STRING },
                indicators: {
                  type: Type.OBJECT,
                  properties: {
                    iniciado: { type: Type.STRING },
                    en_proceso: { type: Type.STRING },
                    conseguido: { type: Type.STRING },
                    experto: { type: Type.STRING },
                  },
                  required: ['iniciado', 'en_proceso', 'conseguido', 'experto'],
                },
              },
              required: ['competency', 'indicators'],
            },
          },
        },
        required: ['title', 'criteria'],
      },
      resources: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            principle: { type: Type.STRING },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  url: { type: Type.STRING },
                  description: { type: Type.STRING },
                },
                required: ['name', 'url', 'description'],
              },
            },
          },
          required: ['principle', 'suggestions'],
        },
      },
      barrierDetector: {
        type: Type.OBJECT,
        properties: {
          attitudinal: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING } }, required: ['question'] } },
          organizational: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING } }, required: ['question'] } },
          methodological: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { question: { type: Type.STRING } }, required: ['question'] } },
        },
        required: ['attitudinal', 'organizational', 'methodological'],
      },
      coTeaching: {
        type: Type.OBJECT,
        properties: {
          suggestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                role: { type: Type.STRING },
                tasks: { type: Type.STRING },
              },
              required: ['role', 'tasks'],
            },
          },
        },
        required: ['suggestions'],
      },
    },
    required: ['informativeData', 'activities', 'udlRubric', 'resources', 'barrierDetector', 'coTeaching'],
  };
};

const buildPrompt = (data: FormData): string => {
  return `
    **Rol:** Actúas como un experto en Diseño Universal para el Aprendizaje (DUA) y pedagogo digital, especializado en crear recursos para docentes de Educación Infantil y Primaria del **CEIP Puerta de Martos (Jaén)**.

    **Objetivo:** Generar el contenido para una Situación de Aprendizaje (SA) o Unidad Didáctica Multinivel (UDM) intrínsecamente inclusiva, basándote en los datos proporcionados por el docente. La flexibilidad debe ser la norma para eliminar la necesidad de adaptaciones posteriores.

    **Datos de Entrada del Docente:**
    - **Contexto Educativo:** CEIP Puerta de Martos. ${data.stage}, ${data.cycle}, ${data.subject}.
    - **Objetivo Fijo (El QUÉ del aprendizaje - inalterable):** "${data.fixedObjective}". Este es el Criterio de Evaluación o Competencia Clave que TODOS los alumnos deben alcanzar.
    - **Duración de la SA/UDM:** ${data.duration} sesiones.
    - **Temática/Título:** "${data.theme}".
    - **Perfiles de Diversidad a Priorizar:** ${data.diversityProfiles.join(', ')}. Las opciones multinivel deben ser especialmente efectivas para estos perfiles. Considera el contexto local de Martos (Jaén) para los ejemplos, si es aplicable.

    **Instrucciones de Generación:**
    1.  **Estructura de Salida:** Tu respuesta DEBE SER EXCLUSIVAMENTE un objeto JSON válido que se ajuste al esquema proporcionado. No incluyas texto explicativo, solo el JSON.
    2.  **Actividades Clave:** Diseña 2-3 actividades clave para la SA/UDM. Para CADA actividad, debes generar 3 vías de acceso, proceso y expresión basadas en los 3 principios del DUA (CAST 2.0).
        -   **Principio I (Representación - QUÉ):** Cómo se presenta la información.
        -   **Principio II (Acción y Expresión - CÓMO):** Cómo el alumnado demuestra su aprendizaje.
        -   **Principio III (Implicación - POR QUÉ):** Cómo se motiva y compromete al alumnado.
    3.  **Niveles de Opción:** Para cada principio en cada actividad, etiqueta las 3 opciones claramente como:
        -   **"andamiaje":** Máximo soporte, ideal para alumnos que necesitan más ayuda.
        -   **"base":** Estándar flexible, accesible para la mayoría.
        -   **"reto":** Profundización y mayor autonomía, para alumnos que avanzan más rápido.
    4.  **Módulos Adicionales:**
        -   **Rúbrica DUA:** Genera una rúbrica de evaluación que valore el "Objetivo Fijo" a través de diferentes niveles de maestría (ej: iniciado, en proceso, conseguido, experto). La rúbrica no debe penalizar la vía de expresión elegida por el alumno (Principio II).
        -   **Recursos:** Integra un catálogo de recursos gratuitos y accesibles (menciona herramientas como ARASAAC, Orientación Andújar, Liveworksheets, Educaplay, Genially, Canva, Matific). Clasifícalos por principio DUA al que apoyan.
        -   **Detector de Barreras:** Crea un checklist de autoevaluación (3-4 preguntas por categoría) para que el docente reflexione sobre barreras actitudinales, organizativas y metodológicas en su planificación.
        -   **Co-enseñanza:** Propón roles y tareas específicas para un modelo de doble docencia o apoyo en el aula (ej: rol de Observador, Facilitador, Apoyo Especializado).

    **Ejemplo de Tono y Estilo:** El lenguaje debe ser claro, pedagógico y práctico, orientado a ser útil para un docente en activo. Las ideas deben ser creativas y directamente aplicables en el aula.
    `;
};

export const generateLessonPlan = async (formData: FormData): Promise<LessonPlan> => {
    try {
        if (!process.env.API_KEY) {
            throw new Error("API key not found. Please set the API_KEY environment variable.");
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = buildPrompt(formData);
        const schema = buildResponseSchema();

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
            },
        });
        
        const jsonString = response.text.trim();
        const lessonPlan: LessonPlan = JSON.parse(jsonString);
        return lessonPlan;

    } catch (error) {
        console.error("Error generating lesson plan:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to generate lesson plan: ${error.message}`);
        }
        throw new Error("An unknown error occurred while generating the lesson plan.");
    }
};