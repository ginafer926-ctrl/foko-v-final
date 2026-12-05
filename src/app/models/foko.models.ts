export type PrioridadTarea = 'Alta' | 'Media' | 'Baja';
export type CategoriaTarea = 'Trabajo' | 'Estudio' | 'Personal' | 'Urgente';
export type CategoriaHabito = 'Salud' | 'Mente' | 'Productividad' | 'Bienestar';

export interface Tarea {
  id: string;
  titulo: string;
  descripcion: string;
  fechaLimite: string;
  prioridad: PrioridadTarea;
  categoria: CategoriaTarea;
  completada: boolean;
  creadaEn: number;
}

export interface Habito {
  id: string;
  nombre: string;
  categoria: CategoriaHabito;
  metaDiaria: string;
  completadoHoy: boolean;
  ultimoDiaCumplido?: string; // YYYY-MM-DD para reinicio diario automático
  racha: number;
  mejorRacha: number;
  creadoEn: number;
}

export interface PreferenciasUsuario {
  nombreUsuario: string;
  modoOscuro: boolean;
  objetivoDiarioPct: number;
}
