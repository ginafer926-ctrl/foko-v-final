import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle,
  IonContent, IonInput, IonButton, IonCheckbox, IonSelect,
  IonSelectOption, IonIcon, IonToast
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  flameOutline, addCircleOutline, trashOutline, trophyOutline,
  sparklesOutline
} from 'ionicons/icons';
import { StorageService } from '../../services/storage.service';
import { Habito, CategoriaHabito } from '../../models/foko.models';

@Component({
  selector: 'app-habitos',
  standalone: true,
  imports: [
    FormsModule, IonHeader, IonToolbar, IonButtons, IonMenuButton, IonTitle,
    IonContent, IonInput, IonButton, IonCheckbox, IonSelect,
    IonSelectOption, IonIcon, IonToast
  ],
  styles: [`
    .page-wrap {
      max-width: 860px;
      margin: 0 auto;
      padding: 14px 16px 96px 16px;
    }
    .summary-strip {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: linear-gradient(135deg, #065F46 0%, #10B981 100%);
      color: #FFFFFF;
      border-radius: 18px;
      padding: 16px 20px;
      margin-bottom: 16px;
      box-shadow: 0 12px 24px -6px rgba(16, 185, 129, 0.35);
    }
    .preset-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 12px;
    }
    .preset-chip {
      border: 1px solid var(--foko-border);
      background: var(--foko-surface-alt);
      color: var(--foko-text);
      border-radius: 999px;
      padding: 5px 11px;
      font-size: 11.5px;
      font-weight: 600;
      cursor: pointer;
    }
    .habit-card {
      background: var(--foko-surface);
      border: 1px solid var(--foko-border);
      border-radius: 16px;
      padding: 14px 16px;
      margin-bottom: 12px;
      box-shadow: var(--foko-shadow);
      display: flex;
      align-items: center;
      gap: 12px;
      transition: border-color 0.2s ease;
    }
    .habit-card.done {
      border-color: #10B981;
      background: rgba(16, 185, 129, 0.04);
    }
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-top: 12px;
    }
    @media (max-width: 540px) {
      .form-grid {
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
        <ion-title style="font-weight: 800;">Hábitos y Rachas</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="page-wrap">
        <!-- Resumen superior de hábitos -->
        <div class="summary-strip">
          <div>
            <div style="font-size: 12px; font-weight: 700; opacity: 0.9; text-transform: uppercase;">
              Cumplimiento Diario (RF5)
            </div>
            <div style="font-size: 26px; font-weight: 800; margin-top: 2px;">
              {{ storage.habitosCompletadosCount() }} de {{ storage.habitos().length }} completados
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 11.5px; opacity: 0.9;">Racha máxima</div>
            <div style="font-size: 20px; font-weight: 800;">🔥 {{ storage.rachaMaximaGlobal() }} días</div>
          </div>
        </div>

        <!-- Formulario de creación -->
        <div class="foko-card">
          <div class="foko-section-title">
            <span>Nuevo Hábito de Bienestar</span>
          </div>

          <ion-input
            label="Nombre del hábito *"
            labelPlacement="stacked"
            fill="outline"
            placeholder="Ej. Beber 2L de agua, Meditar 10 min..."
            [(ngModel)]="nuevoNombre"
            (keyup.enter)="crearHabito()">
          </ion-input>

          <div class="form-grid">
            <ion-select label="Categoría" labelPlacement="stacked" fill="outline" [(ngModel)]="nuevaCategoria">
              <ion-select-option value="Salud">Salud</ion-select-option>
              <ion-select-option value="Mente">Mente</ion-select-option>
              <ion-select-option value="Productividad">Productividad</ion-select-option>
              <ion-select-option value="Bienestar">Bienestar</ion-select-option>
            </ion-select>

            <ion-input
              label="Meta diaria"
              labelPlacement="stacked"
              fill="outline"
              placeholder="Ej. 20 minutos"
              [(ngModel)]="nuevaMeta">
            </ion-input>
          </div>

          <!-- Sugerencias rápidas de un toque -->
          <div class="preset-row">
            <button class="preset-chip" (click)="usarPlantilla('Beber 2L de agua', 'Salud', '8 vasos')">+ 💧 Agua 2L</button>
            <button class="preset-chip" (click)="usarPlantilla('Lectura enfocada', 'Mente', '20 min')">+ 📚 Leer 20m</button>
            <button class="preset-chip" (click)="usarPlantilla('Caminata activa', 'Bienestar', '30 min')">+ 🚶 Caminar 30m</button>
            <button class="preset-chip" (click)="usarPlantilla('Bloque sin celular', 'Productividad', '45 min')">+ 🎯 Enfoque 45m</button>
          </div>

          <ion-button expand="block" color="success" class="ion-margin-top" style="--border-radius: 14px; font-weight: 700;" (click)="crearHabito()">
            <ion-icon slot="start" name="add-circle-outline"></ion-icon>
            Agregar Hábito Diario
          </ion-button>
        </div>

        <!-- Lista de hábitos -->
        <div class="foko-section-title" style="margin-top: 18px;">
          <span>Mis Hábitos Activos</span>
          <span style="font-size: 12px; color: var(--foko-text-muted);">{{ storage.porcentajeHabitos() }}% hoy</span>
        </div>

        @for (habito of storage.habitos(); track habito.id) {
          <div class="habit-card" [class.done]="habito.completadoHoy">
            <ion-checkbox
              color="success"
              [checked]="habito.completadoHoy"
              (ionChange)="alternarHabito(habito)">
            </ion-checkbox>

            <div style="flex: 1; min-width: 0;">
              <div [class.foko-completed-text]="habito.completadoHoy" style="font-weight: 700; font-size: 15px;">
                {{ habito.nombre }}
              </div>
              <div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 6px;">
                <span class="foko-pill" style="background: rgba(29, 78, 216, 0.12); color: #1D4ED8;">
                  {{ habito.categoria }}
                </span>
                <span class="foko-pill" style="background: rgba(16, 185, 129, 0.15); color: #059669;">
                  🔥 Racha: {{ habito.racha }}d (Récord: {{ habito.mejorRacha }}d)
                </span>
                <span style="font-size: 11.5px; color: var(--foko-text-muted);">
                  Meta: {{ habito.metaDiaria }}
                </span>
              </div>
            </div>

            <ion-button fill="clear" size="small" color="danger" (click)="eliminar(habito)" aria-label="Eliminar hábito">
              <ion-icon slot="icon-only" name="trash-outline"></ion-icon>
            </ion-button>
          </div>
        } @empty {
          <div class="foko-empty-state">
            <ion-icon name="flame-outline" style="font-size: 38px; color: #10B981;"></ion-icon>
            <h4 style="margin: 8px 0 4px 0; font-weight: 800; color: var(--foko-text);">Construye tu rutina diaria</h4>
            <p style="margin: 0; font-size: 13px;">
              Agrega un hábito arriba o elige una de las plantillas rápidas para empezar tu racha.
            </p>
          </div>
        }
      </div>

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
export class HabitosPage {
  storage = inject(StorageService);

  nuevoNombre = '';
  nuevaCategoria: CategoriaHabito = 'Bienestar';
  nuevaMeta = '1 vez al día';

  toastVisible = signal(false);
  toastMsg = signal('');

  constructor() {
    addIcons({
      flameOutline,
      addCircleOutline,
      trashOutline,
      trophyOutline,
      sparklesOutline
    });
  }

  usarPlantilla(nombre: string, cat: CategoriaHabito, meta: string): void {
    this.nuevoNombre = nombre;
    this.nuevaCategoria = cat;
    this.nuevaMeta = meta;
  }

  crearHabito(): void {
    if (!this.nuevoNombre.trim()) {
      this.mostrarToast('Escribe el nombre del hábito antes de agregarlo.');
      return;
    }
    this.storage.agregarHabito(this.nuevoNombre, this.nuevaCategoria, this.nuevaMeta);
    this.nuevoNombre = '';
    this.nuevaCategoria = 'Bienestar';
    this.nuevaMeta = '1 vez al día';
    this.mostrarToast('Hábito registrado en almacenamiento local.');
  }

  alternarHabito(h: Habito): void {
    this.storage.alternarCumplimientoHabito(h.id);
    this.mostrarToast(!h.completadoHoy ? '¡Hábito cumplido hoy! Racha actualizada.' : 'Cumplimiento desmarcado.');
  }

  eliminar(h: Habito): void {
    this.storage.eliminarHabito(h.id);
    this.mostrarToast('Hábito eliminado.');
  }

  private mostrarToast(msg: string): void {
    this.toastMsg.set(msg);
    this.toastVisible.set(true);
  }
}
