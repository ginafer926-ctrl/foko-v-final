import { Injectable, signal, computed } from '@angular/core';
import {
  Tarea,
  Habito,
  PrioridadTarea,
  CategoriaTarea,
  CategoriaHabito,
  PreferenciasUsuario
} from '../models/foko.models';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private readonly TAREAS_KEY = 'foko_tareas_v1';
  private readonly HABITOS_KEY = 'foko_habitos_v1';
  private readonly PREFS_KEY = 'foko_prefs_v1';

  preferencias = signal<PreferenciasUsuario>(this.cargarPreferencias());
  tareas = signal<Tarea[]>(this.cargarTareas());
  habitos = signal<Habito[]>(this.cargarHabitos());

  constructor() {
    this.aplicarTema(this.preferencias().modoOscuro);
    this.verificarReinicioDiarioHabitos();
  }

  // Métricas reactivas RF6
  tareasCompletadasCount = computed(() =>
    this.tareas().filter(t => t.completada).length
  );

  tareasPendientesCount = computed(() =>
    this.tareas().filter(t => !t.completada).length
  );

  tareasAltaPrioridadPendientes = computed(() =>
    this.tareas().filter(t => !t.completada && t.prioridad === 'Alta').length
  );

  habitosCompletadosCount = computed(() =>
    this.habitos().filter(h => h.completadoHoy).length
  );

  porcentajeTareas = computed(() => {
    const lista = this.tareas();
    if (lista.length === 0) return 0;
    return Math.round((this.tareasCompletadasCount() / lista.length) * 100);
  });

  porcentajeHabitos = computed(() => {
    const lista = this.habitos();
    if (lista.length === 0) return 0;
    return Math.round((this.habitosCompletadosCount() / lista.length) * 100);
  });

  // RF6: Porcentaje de avance diario consolidado (tareas + hábitos)
  porcentajeConsolidado = computed(() => {
    const totalRegistros = this.tareas().length + this.habitos().length;
    if (totalRegistros === 0) return 0;
    const totalCompletados =
      this.tareasCompletadasCount() + this.habitosCompletadosCount();
    return Math.round((totalCompletados / totalRegistros) * 100);
  });

  rachaMaximaGlobal = computed(() => {
    const lista = this.habitos();
    if (lista.length === 0) return 0;
    return Math.max(...lista.map(h => Math.max(h.racha || 0, h.mejorRacha || 0)));
  });

  mensajeMotivacional = computed(() => {
    const pct = this.porcentajeConsolidado();
    const total = this.tareas().length + this.habitos().length;
    if (total === 0) return 'Comienza agregando tu primera tarea o hábito del día.';
    if (pct === 100) return '¡Jornada perfecta! Completaste el 100 % de tus objetivos hoy.';
    if (pct >= 70) return '¡Gran ritmo! Estás muy cerca de cerrar tu día con éxito.';
    if (pct >= 40) return 'Buen avance. Mantén el enfoque en tus prioridades clave.';
    return 'Cada paso cuenta. Completa una tarea rápida para ganar impulso.';
  });

  private hoyISO(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private cargarPreferencias(): PreferenciasUsuario {
    try {
      const raw = localStorage.getItem(this.PREFS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      nombreUsuario: 'Usuario FoKo',
      modoOscuro: false,
      objetivoDiarioPct: 80
    };
  }

  actualizarPreferencias(parcial: Partial<PreferenciasUsuario>): void {
    const actualizadas = { ...this.preferencias(), ...parcial };
    localStorage.setItem(this.PREFS_KEY, JSON.stringify(actualizadas));
    this.preferencias.set(actualizadas);
    this.aplicarTema(actualizadas.modoOscuro);
  }

  alternarModoOscuro(): void {
    this.actualizarPreferencias({ modoOscuro: !this.preferencias().modoOscuro });
  }

  private aplicarTema(oscuro: boolean): void {
    if (typeof document !== 'undefined') {
      document.body.classList.toggle('dark-theme', oscuro);
    }
  }

  private cargarTareas(): Tarea[] {
    try {
      const data = localStorage.getItem(this.TAREAS_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data) as Tarea[];
      return parsed.map(t => ({
        ...t,
        prioridad: t.prioridad || 'Media',
        categoria: t.categoria || 'Personal'
      }));
    } catch {
      return [];
    }
  }

  private guardarTareas(lista: Tarea[]): void {
    localStorage.setItem(this.TAREAS_KEY, JSON.stringify(lista));
    this.tareas.set(lista);
  }

  private cargarHabitos(): Habito[] {
    try {
      const data = localStorage.getItem(this.HABITOS_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data) as Habito[];
      return parsed.map(h => ({
        ...h,
        categoria: (h.categoria as CategoriaHabito) || 'Bienestar',
        metaDiaria: h.metaDiaria || '1 vez al día',
        racha: h.racha || 0,
        mejorRacha: h.mejorRacha || h.racha || 0
      }));
    } catch {
      return [];
    }
  }

  private guardarHabitos(lista: Habito[]): void {
    localStorage.setItem(this.HABITOS_KEY, JSON.stringify(lista));
    this.habitos.set(lista);
  }

  // Reinicio diario automático si el último cumplimiento fue en una fecha anterior a hoy
  verificarReinicioDiarioHabitos(): void {
    const hoy = this.hoyISO();
    let huboCambio = false;
    const actualizados = this.habitos().map(h => {
      if (h.completadoHoy && h.ultimoDiaCumplido && h.ultimoDiaCumplido !== hoy) {
        huboCambio = true;
        return { ...h, completadoHoy: false };
      }
      return h;
    });
    if (huboCambio) {
      this.guardarHabitos(actualizados);
    }
  }

  // RF1: Registrar nueva tarea localmente
  agregarTarea(
    titulo: string,
    descripcion: string,
    fechaLimite: string,
    prioridad: PrioridadTarea = 'Media',
    categoria: CategoriaTarea = 'Personal'
  ): void {
    const nueva: Tarea = {
      id: Date.now().toString(),
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      fechaLimite: fechaLimite || 'Sin fecha',
      prioridad,
      categoria,
      completada: false,
      creadaEn: Date.now()
    };
    this.guardarTareas([nueva, ...this.tareas()]);
  }

  // Edición completa de tarea existente (valor agregado comercial)
  editarTarea(
    id: string,
    cambios: {
      titulo: string;
      descripcion: string;
      fechaLimite: string;
      prioridad: PrioridadTarea;
      categoria: CategoriaTarea;
    }
  ): void {
    const actualizada = this.tareas().map(t =>
      t.id === id
        ? {
            ...t,
            titulo: cambios.titulo.trim(),
            descripcion: cambios.descripcion.trim(),
            fechaLimite: cambios.fechaLimite || 'Sin fecha',
            prioridad: cambios.prioridad,
            categoria: cambios.categoria
          }
        : t
    );
    this.guardarTareas(actualizada);
  }

  // RF2: Alternar estado completada/pendiente
  alternarEstadoTarea(id: string): void {
    const actualizada = this.tareas().map(t =>
      t.id === id ? { ...t, completada: !t.completada } : t
    );
    this.guardarTareas(actualizada);
  }

  // RF3: Eliminar tarea localmente
  eliminarTarea(id: string): void {
    const filtrada = this.tareas().filter(t => t.id !== id);
    this.guardarTareas(filtrada);
  }

  // RF5: Registrar nuevo hábito de bienestar en almacenamiento local independiente
  agregarHabito(
    nombre: string,
    categoria: CategoriaHabito = 'Bienestar',
    metaDiaria: string = '1 vez al día'
  ): void {
    const nuevo: Habito = {
      id: Date.now().toString(),
      nombre: nombre.trim(),
      categoria,
      metaDiaria: metaDiaria.trim() || '1 vez al día',
      completadoHoy: false,
      racha: 0,
      mejorRacha: 0,
      creadoEn: Date.now()
    };
    this.guardarHabitos([nuevo, ...this.habitos()]);
  }

  // RF5: Marcar o desmarcar cumplimiento diario y actualizar racha
  alternarCumplimientoHabito(id: string): void {
    const hoy = this.hoyISO();
    const actualizada = this.habitos().map(h => {
      if (h.id !== id) return h;
      const nuevoEstado = !h.completadoHoy;
      const nuevaRacha = nuevoEstado ? h.racha + 1 : Math.max(0, h.racha - 1);
      const mejor = Math.max(h.mejorRacha || 0, nuevaRacha);
      return {
        ...h,
        completadoHoy: nuevoEstado,
        ultimoDiaCumplido: nuevoEstado ? hoy : undefined,
        racha: nuevaRacha,
        mejorRacha: mejor
      };
    });
    this.guardarHabitos(actualizada);
  }

  eliminarHabito(id: string): void {
    const filtrada = this.habitos().filter(h => h.id !== id);
    this.guardarHabitos(filtrada);
  }

  // Cargar datos de demostración profesionales para onboarding inmediato
  cargarDatosDemo(): void {
    const hoy = this.hoyISO();
    const tareasDemo: Tarea[] = [
      {
        id: 'demo-t1',
        titulo: 'Preparar presentación ejecutiva del proyecto',
        descripcion: 'Revisar métricas de rendimiento y capturas finales',
        fechaLimite: hoy,
        prioridad: 'Alta',
        categoria: 'Trabajo',
        completada: true,
        creadaEn: Date.now() - 3600000
      },
      {
        id: 'demo-t2',
        titulo: 'Estudiar arquitectura Angular Signals',
        descripcion: 'Repasar estado reactivo y computed signals',
        fechaLimite: hoy,
        prioridad: 'Media',
        categoria: 'Estudio',
        completada: false,
        creadaEn: Date.now() - 1800000
      },
      {
        id: 'demo-t3',
        titulo: 'Planificar agenda semanal de prioridades',
        descripcion: 'Definir bloques de enfoque profundo sin distracciones',
        fechaLimite: hoy,
        prioridad: 'Baja',
        categoria: 'Personal',
        completada: false,
        creadaEn: Date.now() - 900000
      }
    ];

    const habitosDemo: Habito[] = [
      {
        id: 'demo-h1',
        nombre: 'Hidratación consciente (2 litros)',
        categoria: 'Salud',
        metaDiaria: '8 vasos al día',
        completadoHoy: true,
        ultimoDiaCumplido: hoy,
        racha: 6,
        mejorRacha: 12,
        creadoEn: Date.now() - 7200000
      },
      {
        id: 'demo-h2',
        nombre: 'Lectura enfocada sin pantallas',
        categoria: 'Mente',
        metaDiaria: '25 minutos',
        completadoHoy: true,
        ultimoDiaCumplido: hoy,
        racha: 9,
        mejorRacha: 14,
        creadoEn: Date.now() - 5400000
      },
      {
        id: 'demo-h3',
        nombre: 'Caminata o movilidad activa',
        categoria: 'Bienestar',
        metaDiaria: '30 minutos',
        completadoHoy: false,
        racha: 3,
        mejorRacha: 7,
        creadoEn: Date.now() - 3600000
      }
    ];

    this.guardarTareas(tareasDemo);
    this.guardarHabitos(habitosDemo);
  }

  exportarRespaldoJSON(): string {
    return JSON.stringify(
      {
        app: 'FoKo',
        version: '2.0.0',
        exportadoEn: new Date().toISOString(),
        preferencias: this.preferencias(),
        tareas: this.tareas(),
        habitos: this.habitos()
      },
      null,
      2
    );
  }
}
