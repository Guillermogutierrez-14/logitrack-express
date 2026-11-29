import { Injectable, computed, signal } from '@angular/core';
import { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';

/**
 * Datos iniciales mockeados: simulan los paquetes que llegan por la cinta
 * transportadora al puesto de inspección del operario.
 */
const MOCK_PACKAGES: WarehousePackage[] = [
  {
    id: 'a1b2c3d4-0001',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'Madrid - Hub Norte',
    weightKg: 4.2,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:15:00')
  },
  {
    id: 'a1b2c3d4-0002',
    trackingCode: 'LTK-1043-ES',
    destinationHub: 'Barcelona - Hub Litoral',
    weightKg: 12.8,
    priority: 'STANDARD',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:16:00')
  },
  {
    id: 'a1b2c3d4-0003',
    trackingCode: 'LTK-1044-ES',
    destinationHub: 'Valencia - Hub Este',
    weightKg: 1.1,
    priority: 'LOW',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T07:17:00')
  },
  {
    id: 'a1b2c3d4-0004',
    trackingCode: 'LTK-1045-ES',
    destinationHub: 'Sevilla - Hub Sur',
    weightKg: 7.4,
    priority: 'CRITICAL',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-29T07:10:00')
  },
  {
    id: 'a1b2c3d4-0005',
    trackingCode: 'LTK-1046-ES',
    destinationHub: 'Bilbao - Hub Norte',
    weightKg: 20.3,
    priority: 'STANDARD',
    status: 'REJECTED',
    timestamp: new Date('2026-11-29T07:05:00')
  }
];

/**
 * Servicio de datos de paquetes de almacén.
 *
 * Expone el estado como Signals de solo lectura (el array interno es
 * inmutable: cada mutación crea una copia nueva con `map`/`filter`,
 * nunca se modifica un objeto `WarehousePackage` en sitio).
 */
@Injectable({ providedIn: 'root' })
export class PackageService {
  /** Estado interno: fuente de verdad, privada y de escritura. */
  private readonly _packages = signal<readonly WarehousePackage[]>(MOCK_PACKAGES);

  /** Listado completo, expuesto como señal de solo lectura. */
  public readonly packages = this._packages.asReadonly();

  /** Término de búsqueda por código de seguimiento (Tarea 2 / Tarea 5). */
  public readonly searchTerm = signal('');

  /** Filtro de prioridad seleccionado en la cabecera ('ALL' = sin filtro). */
  public readonly priorityFilter = signal<PackagePriority | 'ALL'>('ALL');

  /**
   * Lista derivada: aplica búsqueda por trackingCode y filtro de prioridad.
   * Al ser un `computed`, solo se recalcula cuando cambian sus dependencias.
   */
  public readonly filteredPackages = computed(() => {
    const term = this.searchTerm().trim().toUpperCase();
    const priority = this.priorityFilter();

    return this._packages().filter((pkg) => {
      const matchesTerm = term.length === 0 || pkg.trackingCode.toUpperCase().includes(term);
      const matchesPriority = priority === 'ALL' || pkg.priority === priority;
      return matchesTerm && matchesPriority;
    });
  });

  /**
   * Actualiza el estado de un paquete de forma inmutable.
   * @param id Identificador del paquete a actualizar.
   * @param newStatus Nuevo estado ('INSPECTED' | 'REJECTED').
   */
  public updateStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((current) =>
      current.map((pkg) => (pkg.id === id ? { ...pkg, status: newStatus, timestamp: new Date() } : pkg))
    );
  }
}
