import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle,
  IonContent, IonButton, IonIcon, IonCheckbox, IonToast
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  sparklesOutline, checkboxOutline, flameOutline, moonOutline,
  sunnyOutline, downloadOutline, rocketOutline, checkmarkCircleOutline,
  alertCircleOutline, trendingUpOutline
} from 'ionicons/icons';
import { StorageService } from '../../services/storage.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink, IonHeader, IonToolbar, IonButtons, IonMenuButton,
    IonTitle, IonContent, IonButton, IonIcon, IonCheckbox, IonToast
  ],
  styles: [`
    .page-wrap {
      max-width: 860px;
      margin: 0 auto;
      padding: 16px 16px 88px 16px;
    }
    .hero-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
    }
    .hero-pct {
      font-size: 42px;
      font-weight: 800;
      line-height: 1;
      margin: 8px 0 4px 0;
      letter-spacing: -1px;
    }
    .progress-track {
      width: 100%;
      height: 10px;
      background: rgba(255, 255, 255, 0.22);
      border-radius: 999px;
      overflow: hidden;
      margin: 14px 0 10px 0;
    }
    .progress-fill {
      height: 100%;
      background: #34D399;
      border-radius: 999px;
      transition: width 0.35s ease;
    }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 12px;
      margin-bottom: 18px;
    }
    @media (max-width: 600px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }
    }
    .kpi-box {
      background: var(--foko-surface);
      border: 1px solid var(--foko-border);
      border-radius: 16px;
      padding: 14px 16px;
      box-shadow: var(--foko-shadow);
    }
    .kpi-label {
      font-size: 12px;
      font-weight: 600;
      color: var(--foko-text-muted);
    }
    .kpi-val {
      font-size: 22px;
      font-weight: 800;
      color: var(--foko-text);
      margin-top: 4px;
    }
    .quick-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 10px 0;
      border-bottom: 1px solid var(--foko-border);
      gap: 10px;
    }
    .quick-row:last-child {
      border-bottom: none;
    }
    .action-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 8px;
    }
    @media (max-width: 520px) {
      .action-grid {
        grid-template-columns: 1fr;
      }
    }
  `],
  template: `
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-menu-button></ion-menu-button>
        </ion-buttons>
        <ion-title style="font-weight: 800;">FoKo · Tablero</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="storage.alternarModoOscuro()" aria-label="Cambiar tema">
            <ion-icon slot="icon-only" [name]="storage.preferencias().modoOscuro ? 'sunny-outline' : 'moon-outline'"></ion-icon>
          </ion-button>
          <ion-button (click)="descargarRespaldo()" aria-label="Exportar respaldo">
            <ion-icon slot="icon-only" name="download-outline"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-wrap">
        <!-- Hero Consolidado RF6 -->
        <div class="foko-hero-card">
          <div class="hero-top">
            <div>
              <span style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.8px; color: #BAE6FD;">
                Avance Diario Consolidado
              </span>
              <div class="hero-pct">{{ storage.porcentajeConsolidado() }}%</div>
            </div>
            <span class="foko-pill" style="background: rgba(255,255,255,0.16); color: #FFFFFF;">
              <ion-icon name="trending-up-outline"></ion-icon>
              Tiempo real
            </span>
          </div>

          <div class="progress-track">
            <div class="progress-fill" [style.width.%]="storage.porcentajeConsolidado()"></div>
          </div>

          <p style="margin: 0; font-size: 13.5px; color: #E0F2FE; font-weight: 500;">
            {{ storage.mensajeMotivacional() }}
          </p>
        </div>

        <!-- Banner de bienvenida si aún no hay datos -->
        @if (storage.tareas().length === 0 && storage.habitos().length === 0) {
          <div class="foko-card" style="border-left: 4px solid #1D4ED8;">
            <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
              <div>
                <h3 style="margin: 0 0 4px 0; font-weight: 800; font-size: 15px;">¿Primera vez en FoKo?</h3>
                <p style="margin: 0; font-size: 13px; color: var(--foko-text-muted);">
                  Carga un conjunto de datos de ejemplo para explorar métricas, prioridades y rachas al instante.
                </p>
              </div>
              <ion-button size="small" (click)="activarDemo()">
                <ion-icon slot="start" name="rocket-outline"></ion-icon>
                Cargar datos demo
              </ion-button>
            </div>
          </div>
        }

        <!-- Tarjetas KPI -->
        <div class="kpi-grid">
          <div class="kpi-box">
            <div class="kpi-label">Tareas Completadas</div>
            <div class="kpi-val">
              {{ storage.tareasCompletadasCount() }}/{{ storage.tareas().length }}
              <span style="font-size: 13px; color: #1D4ED8; font-weight: 700;">({{ storage.porcentajeTareas() }}%)</span>
            </div>
          </div>

          <div class="kpi-box">
            <div class="kpi-label">Hábitos Cumplidos Hoy</div>
            <div class="kpi-val">
              {{ storage.habitosCompletadosCount() }}/{{ storage.habitos().length }}
              <span style="font-size: 13px; color: #10B981; font-weight: 700;">({{ storage.porcentajeHabitos() }}%)</span>
            </div>
          </div>

          <div class="kpi-box">
            <div class="kpi-label">Prioridad Alta / Racha Máx.</div>
            <div class="kpi-val">
              {{ storage.tareasAltaPrioridadPendientes() }} urg. · {{ storage.rachaMaximaGlobal() }}d
            </div>
          </div>
        </div>

        <!-- Enfoque rápido: Tareas -->
        <div class="foko-card">
          <div class="foko-section-title">
            <span>Enfoque en Tareas Hoy</span>
            <a routerLink="/tareas" style="font-size: 12.5px; color: #1D4ED8; text-decoration: none; font-weight: 700;">Ver todas →</a>
          </div>

          @for (tarea of storage.tareas().slice(0, 4); track tarea.id) {
            <div class="quick-row">
              <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
                <ion-checkbox [checked]="tarea.completada" (ionChange)="storage.alternarEstadoTarea(tarea.id)"></ion-checkbox>
                <div>
                  <div [class.foko-completed-text]="tarea.completada" style="font-weight: 700; font-size: 14px;">
                    {{ tarea.titulo }}
                  </div>
                  <div style="font-size: 11.5px; color: var(--foko-text-muted);">
                    {{ tarea.categoria }} · Vence: {{ tarea.fechaLimite }}
                  </div>
                </div>
              </div>
              <span class="foko-pill" [style.background]="bgPrioridad(tarea.prioridad)" [style.color]="fgPrioridad(tarea.prioridad)">
                {{ tarea.prioridad }}
              </span>
            </div>
          } @empty {
            <p style="margin: 6px 0; font-size: 13px; color: var(--foko-text-muted);">No tienes tareas registradas aún.</p>
          }
        </div>

        <!-- Enfoque rápido: Hábitos -->
        <div class="foko-card">
          <div class="foko-section-title">
            <span>Checklist de Hábitos Diarios</span>
            <a routerLink="/habitos" style="font-size: 12.5px; color: #10B981; text-decoration: none; font-weight: 700;">Gestionar →</a>
          </div>

          @for (habito of storage.habitos().slice(0, 4); track habito.id) {
            <div class="quick-row">
              <div style="display: flex; align-items: center; gap: 10px; flex: 1;">
                <ion-checkbox color="success" [checked]="habito.completadoHoy" (ionChange)="storage.alternarCumplimientoHabito(habito.id)"></ion-checkbox>
                <div>
                  <div [class.foko-completed-text]="habito.completadoHoy" style="font-weight: 700; font-size: 14px;">
                    {{ habito.nombre }}
                  </div>
                  <div style="font-size: 11.5px; color: var(--foko-text-muted);">
                    {{ habito.categoria }} · Meta: {{ habito.metaDiaria }}
                  </div>
                </div>
              </div>
              <span class="foko-pill" style="background: rgba(16, 185, 129, 0.14); color: #059669;">
                🔥 {{ habito.racha }}d
              </span>
            </div>
          } @empty {
            <p style="margin: 6px 0; font-size: 13px; color: var(--foko-text-muted);">Aún no has creado hábitos diarios.</p>
          }
        </div>

        <div class="action-grid">
          <ion-button expand="block" routerLink="/tareas" style="--border-radius: 14px; font-weight: 700;">
            <ion-icon slot="start" name="checkbox-outline"></ion-icon>
            Administrar Tareas
          </ion-button>
          <ion-button expand="block" color="success" routerLink="/habitos" style="--border-radius: 14px; font-weight: 700;">
            <ion-icon slot="start" name="flame-outline"></ion-icon>
            Registrar Hábitos
          </ion-button>
        </div>
      </div>

      <ion-toast
        [isOpen]="toastVisible()"
        [message]="toastMsg()"
        duration="2400"
        position="bottom"
        (didDismiss)="toastVisible.set(false)">
      </ion-toast>
    </ion-content>
  `
})
export class DashboardPage {
  storage = inject(StorageService);
  toastVisible = signal(false);
  toastMsg = signal('');

  constructor() {
    addIcons({
      sparklesOutline,
      checkboxOutline,
      flameOutline,
      moonOutline,
      sunnyOutline,
      downloadOutline,
      rocketOutline,
      checkmarkCircleOutline,
      alertCircleOutline,
      trendingUpOutline
    });
  }

  bgPrioridad(p: string): string {
    if (p === 'Alta') return 'rgba(239, 68, 68, 0.14)';
    if (p === 'Baja') return 'rgba(16, 185, 129, 0.14)';
    return 'rgba(245, 158, 11, 0.15)';
  }

  fgPrioridad(p: string): string {
    if (p === 'Alta') return '#DC2626';
    if (p === 'Baja') return '#059669';
    return '#D97706';
  }

  activarDemo(): void {
    this.storage.cargarDatosDemo();
    this.toastMsg.set('Datos de demostración cargados correctamente.');
    this.toastVisible.set(true);
  }

  descargarRespaldo(): void {
    const json = this.storage.exportarRespaldoJSON();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `foko-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    this.toastMsg.set('Respaldo JSON descargado en tu dispositivo.');
    this.toastVisible.set(true);
  }
}
