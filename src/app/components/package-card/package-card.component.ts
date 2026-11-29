import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { IonBadge, IonButton, IonIcon, IonItem, IonLabel, IonNote } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';
import { WarehousePackage } from '../../models/package.model';

/** Evento emitido al pulsar uno de los botones de acción rápida. */
export interface StatusChangeEvent {
  id: string;
  newStatus: 'INSPECTED' | 'REJECTED';
}

/**
 * Tarjeta de paquete reutilizable (Tarea 3).
 *
 * Componente standalone totalmente desacoplado: no conoce el PackageService,
 * solo recibe datos por @Input() y comunica intención de cambio por
 * @Output(). Es el componente padre quien decide qué hacer con el evento.
 */
@Component({
  selector: 'app-package-card',
  standalone: true,
  imports: [IonItem, IonLabel, IonBadge, IonNote, IonButton, IonIcon],
  templateUrl: './package-card.component.html',
  styleUrl: './package-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PackageCardComponent {
  /** Paquete a representar. Dato de entrada obligatorio. */
  @Input({ required: true }) package!: WarehousePackage;

  /** Emite { id, newStatus } cuando el operario marca el paquete. */
  @Output() statusChange = new EventEmitter<StatusChangeEvent>();

  constructor() {
    addIcons({ checkmarkCircleOutline, closeCircleOutline });
  }

  /** Marca el paquete como inspeccionado correctamente. */
  public markInspected(): void {
    this.statusChange.emit({ id: this.package.id, newStatus: 'INSPECTED' });
  }

  /** Marca el paquete como rechazado (no supera la inspección). */
  public markRejected(): void {
    this.statusChange.emit({ id: this.package.id, newStatus: 'REJECTED' });
  }
}
