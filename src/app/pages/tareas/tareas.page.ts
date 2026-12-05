import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle, IonContent,
  IonSearchbar, IonSegment, IonSegmentButton, IonLabel, IonCheckbox,
  IonButton, IonFab, IonFabButton, IonModal, IonInput, IonTextarea,
  IonSelect, IonSelectOption, IonIcon, IonToast, IonAlert
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, trashOutline, createOutline, calendarOutline,
  funnelOutline, checkmarkDoneOutline
} from 'ionicons/icons';
import { StorageService } from '../../services/storage.service';
import { Tarea, PrioridadTarea, CategoriaTarea } from '../../models/foko.models';

@Component({
  selector: 'app-tareas',
  standalone: true,
  imports: [
    FormsModule, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle,
    IonContent, IonSearchbar, IonSegment, IonSegmentButton, IonLabel,
    IonCheckbox, IonButton, IonFab, IonFabButton, IonModal, IonInput,
    IonTextarea, IonSelect, IonSelectOption, IonIcon, IonToast, IonAlert
  ],
  styles: [`
    .page-wrap {
      max-width: 860px;
      margin: 0 auto;
      padding: 14px 16px 96px 16px;
    }
    .filter-pills {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 10px 0 6px 0;
    }
    .chip-btn {
      border: 1px solid var(--foko-border);
      background: var(--foko-surface);
      color: var(--foko-text-muted);
      border-radius: 999px;
      padding: 6px 13px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }
    .chip-btn.active {
      background: #1D4ED8;
      color: #FFFFFF;
      border-color: #1D4ED8;
    }
    .task-card {
      background: var(--foko-surface);
      border: 1px solid var(--foko-border);
      border-radius: 16px;
      padding: 14px 16px;
      margin-bottom: 12px;
      box-shadow: var(--foko-shadow);
      display: flex;
      align-items: flex-start;
      gap: 12px;
      border-left: 4px solid #CBD5E1;
    }
    .task-card.prio-Alta { border-left-color: #EF4444; }
    .task-card.prio-Media { border-left-color: #F59E0B; }
    .task-card.prio-Baja { border-left-color: #10B981; }
    .task-body {
      flex: 1;
      min-width: 0;
    }
    .task-title {
      font-size: 15px;
      font-weight: 700;
      color: var(--foko-text);
      margin: 0 0 4px 0;
    }
    .task-desc {
      font-size: 13px;
      color: var(--foko-text-muted);
      margin: 0 0 8px 0;
    }
    .task-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 11.5px;
      color: var(--foko-text-muted);
    }
    .task-actions {
      display: flex;
      gap: 2px;
    }
  `],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title style="font-weight: 800;">Gestión de Tareas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-wrap">
        <ion-searchbar
          placeholder="Buscar por título, detalle o categoría..."
          style="--border-radius: 14px; padding: 0 0 10px 0;"
          (ionInput)="textoBusqueda.set($any($event).target.value || '')">
        </ion-searchbar>

        <ion-segment [value]="filtroEstado()" (ionChange)="filtroEstado.set($any($event).detail.value)">
          <ion-segment-button value="todas">
            <ion-label>Todas ({{ storage.tareas().length }})</ion-label>
          </ion-segment-button>
          <ion-segment-button value="pendientes">
            <ion-label>Pendientes ({{ storage.tareasPendientesCount() }})</ion-label>
          </ion-segment-button>
          <ion-segment-button value="completadas">
            <ion-label>Completadas ({{ storage.tareasCompletadasCount() }})</ion-label>
          </ion-segment-button>
        </ion-segment>

        <!-- Filtro adicional por prioridad -->
        <div class="filter-pills">
          <button class="chip-btn" [class.active]="filtroPrioridad() === 'todas'" (click)="filtroPrioridad.set('todas')">
            Prioridad: Todas
          </button>
          <button class="chip-btn" [class.active]="filtroPrioridad() === 'Alta'" (click)="filtroPrioridad.set('Alta')">
            🔴 Alta
          </button>
          <button class="chip-btn" [class.active]="filtroPrioridad() === 'Media'" (click)="filtroPrioridad.set('Media')">
            🟡 Media
          </button>
          <button class="chip-btn" [class.active]="filtroPrioridad() === 'Baja'" (click)="filtroPrioridad.set('Baja')">
            🟢 Baja
          </button>
        </div>

        <div style="margin-top: 10px;">
          @for (tarea of tareasFiltradas(); track tarea.id) {
            <div class="task-card" [class]="'task-card prio-' + (tarea.prioridad || 'Media')">
              <ion-checkbox
                style="margin-top: 2px;"
                [checked]="tarea.completada"
                (ionChange)="alternarTareaConFeedback(tarea)">
              </ion-checkbox>

              <div class="task-body">
                <h3 class="task-title" [class.foko-completed-text]="tarea.completada">
                  {{ tarea.titulo }}
                </h3>
                @if (tarea.descripcion) {
                  <p class="task-desc">{{ tarea.descripcion }}</p>
                }
                <div class="task-meta">
                  <span class="foko-pill" [style.background]="bgPrioridad(tarea.prioridad)" [style.color]="fgPrioridad(tarea.prioridad)">
                    {{ tarea.prioridad || 'Media' }}
                  </span>
                  <span class="foko-pill" style="background: rgba(14, 165, 233, 0.12); color: #0284C7;">
                    {{ tarea.categoria || 'Personal' }}
                  </span>
                  <span style="display: inline-flex; align-items: center; gap: 4px;">
                    <ion-icon name="calendar-outline"></ion-icon>
                    {{ tarea.fechaLimite }}
                  </span>
                </div>
              </div>

              <div class="task-actions">
                <ion-button fill="clear" size="small" color="primary" (click)="abrirModalEditar(tarea)" aria-label="Editar tarea">
                  <ion-icon slot="icon-only" name="create-outline"></ion-icon>
                </ion-button>
                <ion-button fill="clear" size="small" color="danger" (click)="solicitarEliminar(tarea)" aria-label="Eliminar tarea">
                  <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
                </ion-button>
              </div>
            </div>
          } @empty {
            <div class="foko-empty-state">
              <ion-icon name="checkmark-done-outline" style="font-size: 38px; color: #1D4ED8;"></ion-icon>
              <h4 style="margin: 8px 0 4px 0; font-weight: 800; color: var(--foko-text);">Sin tareas en esta vista</h4>
              <p style="margin: 0 0 14px 0; font-size: 13px;">
                Presiona el botón <strong>+</strong> inferior para registrar una nueva actividad.
              </p>
              <ion-button size="small" (click)="abrirModalCrear()">Crear primera tarea</ion-button>
            </div>
          }
        </div>
      </div>

      <ion-fab vertical="bottom" horizontal="end" slot="fixed" style="margin-bottom: 58px;">
        <ion-fab-button (click)="abrirModalCrear()">
          <ion-icon name="add-outline"></ion-icon>
        </ion-fab-button>
      </ion-fab>

      <!-- Modal Crear / Editar Tarea (RF1) -->
      <ion-modal [isOpen]="modalAbierto()" (didDismiss)="modalAbierto.set(false)">
        <ng-template>
          <ion-header>
            <ion-toolbar>
              <ion-title style="font-weight: 800;">
                {{ tareaEditandoId ? 'Editar Tarea' : 'Nueva Tarea' }}
              </ion-title>
              <ion-buttons slot="end">
                <ion-button (click)="modalAbierto.set(false)">Cerrar</ion-button>
              </ion-buttons>
            </ion-toolbar>
          </ion-header>

          <ion-content class="ion-padding">
            <div class="foko-card">
              <ion-input
                label="Título de la tarea *"
                labelPlacement="stacked"
                fill="outline"
                placeholder="Ej. Entregar informe de arquitectura"
                [(ngModel)]="formTitulo">
              </ion-input>

              <div style="margin-top: 14px;">
                <ion-select label="Prioridad" labelPlacement="stacked" fill="outline" [(ngModel)]="formPrioridad">
                  <ion-select-option value="Alta">Alta (Urgente / Crítica)</ion-select-option>
                  <ion-select-option value="Media">Media (Planificada)</ion-select-option>
                  <ion-select-option value="Baja">Baja (Opcional / Flexible)</ion-select-option>
                </ion-select>
              </div>

              <div style="margin-top: 14px;">
                <ion-select label="Categoría" labelPlacement="stacked" fill="outline" [(ngModel)]="formCategoria">
                  <ion-select-option value="Trabajo">Trabajo</ion-select-option>
                  <ion-select-option value="Estudio">Estudio</ion-select-option>
                  <ion-select-option value="Personal">Personal</ion-select-option>
                  <ion-select-option value="Urgente">Urgente</ion-select-option>
                </ion-select>
              </div>

              <div style="margin-top: 14px;">
                <ion-input
                  label="Fecha límite"
                  type="date"
                  labelPlacement="stacked"
                  fill="outline"
                  [(ngModel)]="formFecha">
                </ion-input>
              </div>

              <div style="margin-top: 14px;">
                <ion-textarea
                  label="Descripción o notas"
                  labelPlacement="stacked"
                  fill="outline"
                  rows="3"
                  placeholder="Detalles clave para completar esta actividad..."
                  [(ngModel)]="formDescripcion">
                </ion-textarea>
              </div>

              <ion-button expand="block" class="ion-margin-top" style="--border-radius: 14px; font-weight: 700;" (click)="guardarFormulario()">
                {{ tareaEditandoId ? 'Guardar Cambios' : 'Guardar Tarea' }}
              </ion-button>
            </div>
          </ion-content>
        </ng-template>
      </ion-modal>

      <!-- Confirmación de eliminación segura -->
      <ion-alert
        [isOpen]="alertaEliminarAbierta()"
        header="Eliminar tarea"
        [message]="'¿Deseas eliminar definitivamente «' + (tareaAEliminar?.titulo || '') + '»?'"
        [buttons]="botonesAlerta"
        (didDismiss)="alertaEliminarAbierta.set(false)">
      </ion-alert>

      <ion-toast
        [isOpen]="toastVisible()"
        [message]="toastMsg()"
        duration="2000"
        position="bottom"
        (didDismiss)="toastVisible.set(false)">
      </ion-toast>
    </ion-content>
  `
})
export class TareasPage {
  storage = inject(StorageService);

  filtroEstado = signal<'todas' | 'pendientes' | 'completadas'>('todas');
  filtroPrioridad = signal<'todas' | PrioridadTarea>('todas');
  textoBusqueda = signal<string>('');
  modalAbierto = signal<boolean>(false);

  tareaEditandoId: string | null = null;
  formTitulo = '';
  formFecha = '';
  formDescripcion = '';
  formPrioridad: PrioridadTarea = 'Media';
  formCategoria: CategoriaTarea = 'Personal';

  alertaEliminarAbierta = signal(false);
  tareaAEliminar: Tarea | null = null;

  toastVisible = signal(false);
  toastMsg = signal('');

  botonesAlerta = [
    { text: 'Cancelar', role: 'cancel' },
    {
      text: 'Eliminar',
      role: 'destructive',
      handler: () => {
        if (this.tareaAEliminar) {
          this.storage.eliminarTarea(this.tareaAEliminar.id);
          this.mostrarToast('Tarea eliminada del almacenamiento local.');
          this.tareaAEliminar = null;
        }
      }
    }
  ];

  constructor() {
    addIcons({
      addOutline,
      trashOutline,
      createOutline,
      calendarOutline,
      funnelOutline,
      checkmarkDoneOutline
    });
  }

  tareasFiltradas = computed(() => {
    const estado = this.filtroEstado();
    const prio = this.filtroPrioridad();
    const texto = this.textoBusqueda().toLowerCase().trim();

    return this.storage.tareas().filter(t => {
      const cumpleEstado =
        estado === 'todas' ||
        (estado === 'pendientes' && !t.completada) ||
        (estado === 'completadas' && t.completada);
      const cumplePrio = prio === 'todas' || (t.prioridad || 'Media') === prio;
      const cumpleTexto =
        !texto ||
        t.titulo.toLowerCase().includes(texto) ||
        (t.descripcion && t.descripcion.toLowerCase().includes(texto)) ||
        (t.categoria && t.categoria.toLowerCase().includes(texto));
      return cumpleEstado && cumplePrio && cumpleTexto;
    });
  });

  bgPrioridad(p?: PrioridadTarea): string {
    if (p === 'Alta') return 'rgba(239, 68, 68, 0.14)';
    if (p === 'Baja') return 'rgba(16, 185, 129, 0.14)';
    return 'rgba(245, 158, 11, 0.15)';
  }

  fgPrioridad(p?: PrioridadTarea): string {
    if (p === 'Alta') return '#DC2626';
    if (p === 'Baja') return '#059669';
    return '#D97706';
  }

  abrirModalCrear(): void {
    this.tareaEditandoId = null;
    this.formTitulo = '';
    this.formFecha = '';
    this.formDescripcion = '';
    this.formPrioridad = 'Media';
    this.formCategoria = 'Personal';
    this.modalAbierto.set(true);
  }

  abrirModalEditar(t: Tarea): void {
    this.tareaEditandoId = t.id;
    this.formTitulo = t.titulo;
    this.formFecha = t.fechaLimite === 'Sin fecha' ? '' : t.fechaLimite;
    this.formDescripcion = t.descripcion;
    this.formPrioridad = t.prioridad || 'Media';
    this.formCategoria = t.categoria || 'Personal';
    this.modalAbierto.set(true);
  }

  guardarFormulario(): void {
    if (!this.formTitulo.trim()) {
      this.mostrarToast('Ingresa un título para guardar la tarea.');
      return;
    }

    if (this.tareaEditandoId) {
      this.storage.editarTarea(this.tareaEditandoId, {
        titulo: this.formTitulo,
        descripcion: this.formDescripcion,
        fechaLimite: this.formFecha || 'Sin fecha',
        prioridad: this.formPrioridad,
        categoria: this.formCategoria
      });
      this.mostrarToast('Tarea actualizada correctamente.');
    } else {
      this.storage.agregarTarea(
        this.formTitulo,
        this.formDescripcion,
        this.formFecha || 'Sin fecha',
        this.formPrioridad,
        this.formCategoria
      );
      this.mostrarToast('Nueva tarea guardada localmente.');
    }

    this.modalAbierto.set(false);
  }

  alternarTareaConFeedback(t: Tarea): void {
    this.storage.alternarEstadoTarea(t.id);
    this.mostrarToast(!t.completada ? '¡Tarea completada!' : 'Tarea marcada como pendiente.');
  }

  solicitarEliminar(t: Tarea): void {
    this.tareaAEliminar = t;
    this.alertaEliminarAbierta.set(true);
  }

  private mostrarToast(msg: string): void {
    this.toastMsg.set(msg);
    this.toastVisible.set(true);
  }
}
