
export enum EducationalStage {
  INFANTIL = 'Infantil',
  PRIMARIA = 'Primaria',
}

export enum PrimaryCycle {
  PRIMERO = 'Primer Ciclo (1º, 2º)',
  SEGUNDO = 'Segundo Ciclo (3º, 4º)',
  TERCERO = 'Tercer Ciclo (5º, 6º)',
}

export enum Subject {
  LENGUA = 'Lengua Castellana y Literatura',
  MATEMATICAS = 'Matemáticas',
  CIENCIAS_NATURALES = 'Ciencias de la Naturaleza',
  CIENCIAS_SOCIALES = 'Ciencias Sociales',
  CONOCIMIENTO_MEDIO = 'Conocimiento del Medio',
  EDUCACION_ARTISTICA = 'Educación Artística',
  EDUCACION_FISICA = 'Educación Física',
}

export enum DiversityProfile {
  TDAH = 'TDAH',
  DISLEXIA = 'Dislexia',
  TEA = 'TEA Nivel 1',
  ALTAS_CAPACIDADES = 'Altas Capacidades',
  DISCALCULIA = 'Discalculia',
  DESFASE_CURRICULAR = 'Desfase Curricular',
  MOTIVACION_BAJA = 'Baja Motivación',
}

export interface FormData {
  stage: EducationalStage;
  cycle: PrimaryCycle | 'Infantil';
  subject: Subject;
  fixedObjective: string;
  duration: number;
  theme: string;
  diversityProfiles: DiversityProfile[];
}

export interface UdlOption {
  andamiaje: string;
  base: string;
  reto: string;
}

export interface Activity {
  title: string;
  evaluationCriterion: string;
  representation: UdlOption;
  expression: UdlOption;
  engagement: UdlOption;
}

export interface RubricCriterion {
  competency: string;
  indicators: {
    iniciado: string;
    en_proceso: string;
    conseguido: string;
    experto: string;
  };
}

export interface Rubric {
  title: string;
  criteria: RubricCriterion[];
}

export interface ResourceSuggestion {
  name: string;
  url: string;
  description: string;
}

export interface Resource {
  principle: 'I: Representación' | 'II: Acción y Expresión' | 'III: Implicación';
  suggestions: ResourceSuggestion[];
}

export interface BarrierQuestion {
  question: string;
}

export interface BarrierDetector {
  attitudinal: BarrierQuestion[];
  organizational: BarrierQuestion[];
  methodological: BarrierQuestion[];
}

export interface CoTeachingRole {
  role: 'Observador' | 'Facilitador' | 'Instructor Principal' | 'Apoyo Especializado';
  tasks: string;
}

export interface CoTeaching {
  suggestions: CoTeachingRole[];
}

export interface LessonPlan {
  informativeData: {
    title: string;
    objective: string;
    duration: string;
    context: string;
  };
  activities: Activity[];
  udlRubric: Rubric;
  resources: Resource[];
  barrierDetector: BarrierDetector;
  coTeaching: CoTeaching;
}
