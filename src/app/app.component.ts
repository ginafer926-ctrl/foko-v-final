import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonHeader, IonToolbar,
  IonTitle, IonContent, IonList, IonMenuToggle, IonItem,
  IonLabel, IonRouterOutlet, IonIcon, IonBadge, IonButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  gridOutline, checkboxOutline, flameOutline, moonOutline,
  sunnyOutline, sparklesOutline, shieldCheckmarkOutline
} from 'ionicons/icons';
import { StorageService } from './services/storage.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterLink, RouterLinkActive, IonApp, IonSplitPane, IonMenu, IonHeader,
    IonToolbar, IonTitle, IonContent, IonList, IonMenuToggle,
    IonItem, IonLabel, IonRouterOutlet, IonIcon, IonBadge, IonButton
  ],
  styles: [`
    .brand-header {
      padding: 22px 18px 16px 18px;
      background: linear-gradient(135deg, #0F294A 0%, #1D4ED8 100%);
      color: #ffffff;
    }
    .brand-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 22px;
      font-weight: 800;
      letter-spacing: -0.5px;
    }
    .brand-badge {
      background: rgba(255, 255, 255, 0.18);
      padding: 3px 9px;
      border-radius: 999px;
      font-size: 10.5px;
      font-weight: 700;
    }
    .brand-sub {
      margin: 6px 0 0 0;
      font-size: 12px;
      color: #CBD5E1;
    }
    .nav-item {
      --border-radius: 12px;
      margin: 4px 10px;
      font-weight: 600;
    }
    .nav-item.active-link {
      --background: rgba(29, 78, 216, 0.12);
      --color: #1D4ED8;
      font-weight: 700;
    }
    .menu-footer {
      padding: 16px;
      margin-top: 24px;
      border-top: 1px solid var(--foko-border);
    }
    .mobile-bottom-nav {
      display: none;
    }
    @media (max-width: 991px) {
      .mobile-bottom-nav {
        position: fixed;
        bottom: 0;
        left: 0;
        right: 0;
        height: 62px;
        background: var(--foko-surface);
        border-top: 1px solid var(--foko-border);
        display: flex;
        justify-content: space-around;
        align-items: center;
        z-index: 999;
        padding-bottom: env(safe-area-inset-bottom);
      }
      .bottom-tab {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-decoration: none;
        color: var(--foko-text-muted);
        font-size: 11px;
        font-weight: 600;
        gap: 3px;
        flex: 1;
        height: 100%;
      }
      .bottom-tab.active-link {
        color: #1D4ED8;
        font-weight: 800;
      }
      .bottom-tab ion-icon {
        font-size: 20px;
      }
    }
  `],
  template: `
    <ion-app>
      <ion-split-pane contentId="main-content">
        <ion-menu contentId="main-content" type="overlay">
          <div class="brand-header">
            <div class="brand-logo">
              <span>FoKo</span>
              <span class="brand-badge">PRO · OFFLINE</span>
            </div>
            <p class="brand-sub">Enfoque diario, tareas y hábitos saludables</p>
          </div>

          <ion-content>
            <ion-list lines="none" class="ion-padding-top">
              <ion-menu-toggle auto-hide="false">
                <ion-item class="nav-item" routerLink="/dashboard" routerLinkActive="active-link" routerDirection="root">
                  <ion-icon slot="start" name="grid-outline"></ion-icon>
                  <ion-label>Tablero Ejecutivo</ion-label>
                  <ion-badge slot="end" color="primary">{{ storage.porcentajeConsolidado() }}%</ion-badge>
                </ion-item>

                <ion-item class="nav-item" routerLink="/tareas" routerLinkActive="active-link" routerDirection="root">
                  <ion-icon slot="start" name="checkbox-outline"></ion-icon>
                  <ion-label>Gestión de Tareas</ion-label>
                  <ion-badge slot="end" color="medium">{{ storage.tareasPendientesCount() }}</ion-badge>
                </ion-item>

                <ion-item class="nav-item" routerLink="/habitos" routerLinkActive="active-link" routerDirection="root">
                  <ion-icon slot="start" name="flame-outline"></ion-icon>
                  <ion-label>Hábitos y Rachas</ion-label>
                  <ion-badge slot="end" color="success">{{ storage.habitosCompletadosCount() }}/{{ storage.habitos().length }}</ion-badge>
                </ion-item>
              </ion-menu-toggle>
            </ion-list>

            <div class="menu-footer">
              <ion-button expand="block" fill="outline" size="small" (click)="storage.alternarModoOscuro()">
                <ion-icon slot="start" [name]="storage.preferencias().modoOscuro ? 'sunny-outline' : 'moon-outline'"></ion-icon>
                {{ storage.preferencias().modoOscuro ? 'Cambiar a Modo Claro' : 'Cambiar a Modo Oscuro' }}
              </ion-button>

              <p style="font-size: 11px; color: var(--foko-text-muted); margin-top: 12px; display: flex; align-items: center; gap: 6px;">
                <ion-icon name="shield-checkmark-outline" color="success"></ion-icon>
                Almacenamiento 100 % local y privado
              </p>
            </div>
          </ion-content>
        </ion-menu>

        <div id="main-content" style="width: 100%; height: 100%; position: relative;">
          <ion-router-outlet></ion-router-outlet>

          <!-- Barra inferior móvil tipo app nativa -->
          <nav class="mobile-bottom-nav">
            <a class="bottom-tab" routerLink="/dashboard" routerLinkActive="active-link">
              <ion-icon name="grid-outline"></ion-icon>
              <span>Tablero</span>
            </a>
            <a class="bottom-tab" routerLink="/tareas" routerLinkActive="active-link">
              <ion-icon name="checkbox-outline"></ion-icon>
              <span>Tareas</span>
            </a>
            <a class="bottom-tab" routerLink="/habitos" routerLinkActive="active-link">
              <ion-icon name="flame-outline"></ion-icon>
              <span>Hábitos</span>
            </a>
          </nav>
        </div>
      </ion-split-pane>
    </ion-app>
  `
})
export class AppComponent {
  storage = inject(StorageService);

  constructor() {
    addIcons({
      gridOutline,
      checkboxOutline,
      flameOutline,
      moonOutline,
      sunnyOutline,
      sparklesOutline,
      shieldCheckmarkOutline
    });
  }
}
