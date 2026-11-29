/**
 * Modelo de datos de un paquete gestionado por los operarios de almacén
 * de LogiTrack Express.
 *
 * Tarea 1 — Actividad 2 (DI 0488).
 */

/** Nivel de prioridad logística asignado al paquete en origen. */
export type PackagePriority = 'CRITICAL' | 'STANDARD' | 'LOW';

/** Estado del paquete dentro del flujo de inspección en cinta transportadora. */
export type PackageStatus = 'IN_TRANSIT' | 'INSPECTED' | 'REJECTED';

export interface WarehousePackage {
  /** Identificador único universal (UUID) del paquete. */
  id: string;
  /** Código de seguimiento con formato LTK-XXXX-ES (XXXX = 4 dígitos). */
  trackingCode: string;
  /** Hub logístico de destino final del paquete. */
  destinationHub: string;
  /** Peso del paquete en kilogramos. */
  weightKg: number;
  /** Prioridad de tratamiento del paquete. */
  priority: PackagePriority;
  /** Estado actual dentro del proceso de inspección. */
  status: PackageStatus;
  /** Fecha y hora de registro/última actualización del paquete. */
  timestamp: Date;
}
