import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonItemSliding,
  IonItemOption,
  IonItemOptions,
  IonList,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonTitle,
  IonToolbar
} from '@ionic/angular';
import { PackageCardComponent, StatusChangeEvent } from '../../components/package-card/package-card.component';
import { PackagePriority } from '../../models/package.model';
import { PackageService } from '../../services/package.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonList,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
    PackageCardComponent
  ],
  templateUrl: './home.page.html',
  styleUrl: './home.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomePage {
  /** Inyección del servicio de estado reactivo (Tarea 1). */
  private readonly packageService = inject(PackageService);

  /** Señales expuestas directamente a la plantilla. */
  public readonly packages = this.packageService.filteredPackages;
  public readonly searchTerm = this.packageService.searchTerm;
  public readonly priorityFilter = this.packageService.priorityFilter;

  /** Actualiza el término de búsqueda cuando el operario escribe. */
  public onSearchChange(value: string | null | undefined): void {
    this.packageService.searchTerm.set(value ?? '');
  }

  /** Cambia el filtro de prioridad del segmento superior. */
  public onPriorityChange(value: string | number | undefined): void {
    this.packageService.priorityFilter.set((value as PackagePriority | 'ALL') ?? 'ALL');
  }

  /** Recibe el evento emitido por app-package-card y actualiza el estado. */
  public onStatusChange(event: StatusChangeEvent): void {
    this.packageService.updateStatus(event.id, event.newStatus);
  }
}
