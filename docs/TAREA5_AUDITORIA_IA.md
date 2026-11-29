# Tarea 5 — Interacción con IA: Auditoría Crítica y Refactorización Reactiva

## 1. Prompt exacto utilizado

> "Genera un método de filtrado reactivo en Angular para una barra de
> búsqueda (ion-searchbar) que filtre una lista de paquetes por
> `trackingCode`. Usa RxJS con `debounceTime`, `distinctUntilChanged` y
> `switchMap` para evitar peticiones innecesarias mientras el usuario
> escribe."

## 2. Respuesta textual proporcionada por la IA

```typescript
// home.page.ts (propuesta inicial de la IA)
import { Component, OnInit } from '@angular/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { PackageService } from '../../services/package.service';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html'
})
export class HomePage implements OnInit {
  packages: any[] = [];
  private searchSubject = new Subject<string>();

  constructor(private packageService: PackageService) {}

  ngOnInit() {
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((term) => this.packageService.searchPackages(term))
    ).subscribe((result) => {
      this.packages = result;
    });
  }

  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }
}
```

## 3. Análisis crítico del alumno

La solución que propone la IA **funciona**, pero no es adecuada para
integrarla directamente en el proyecto por tres motivos técnicos
concretos:

| # | Problema detectado | Evidencia en el código |
|---|---|---|
| 1 | **Fuga de memoria (memory leak)** | La llamada a `.subscribe(...)` dentro de `ngOnInit` no se cancela nunca. Si el componente se destruye (por ejemplo, al navegar fuera de la página) y el `Subject` sigue vivo en el servicio, la suscripción permanece activa en memoria y puede volver a ejecutar `this.packages = result` sobre un componente ya destruido. La IA no añade `takeUntilDestroyed()` ni ningún operador `takeUntil`. |
| 2 | **Tipado `any`** | `packages: any[] = []` rompe el `strict: true` configurado en la Tarea 1. Se pierde todo el autocompletado y el control de tipos sobre `WarehousePackage`, y el método `searchPackages(term)` tampoco está tipado (no se sabe qué devuelve). |
| 3 | **Patrón anticuado para este caso de uso** | Usar `Subject` + `subscribe` manual para un simple filtrado **en memoria** sobre un array que ya está en el cliente es sobre-ingeniería: `switchMap` tiene sentido cuando cada pulsación dispara una **petición HTTP cancelable**, pero aquí no hay llamada a red, solo se filtra un array local. Angular moderno resuelve esto de forma más simple y seguro en memoria con `signal` + `computed`, sin RxJS y sin gestionar manualmente ninguna suscripción. |

## 4. Código final corregido e integrado

En vez de incorporar el código de la IA, se ha mantenido (y es el que
está integrado en el proyecto desde la Tarea 1) un enfoque 100 % basado
en Signals, que resuelve el mismo problema sin ninguno de los tres
fallos anteriores:

```typescript
// package.service.ts (ya existente desde la Tarea 1, sin cambios)
public readonly searchTerm = signal('');
public readonly priorityFilter = signal<PackagePriority | 'ALL'>('ALL');

public readonly filteredPackages = computed(() => {
  const term = this.searchTerm().trim().toUpperCase();
  const priority = this.priorityFilter();

  return this._packages().filter((pkg) => {
    const matchesTerm = term.length === 0 || pkg.trackingCode.toUpperCase().includes(term);
    const matchesPriority = priority === 'ALL' || pkg.priority === priority;
    return matchesTerm && matchesPriority;
  });
});
```

```typescript
// home.page.ts (ya existente desde la Tarea 2, sin cambios)
public onSearchChange(value: string | null | undefined): void {
  this.packageService.searchTerm.set(value ?? '');
}
```

### Justificación técnica de por qué es superior y seguro en memoria

- **Sin suscripciones que cancelar:** un `computed()` no es una suscripción
  activa que haya que destruir manualmente; Angular gestiona su ciclo de
  vida junto con el `signal` del que depende. No existe la posibilidad de
  que un callback se ejecute sobre un componente ya destruido, por lo que
  el riesgo de memory leak descrito en el punto 1 desaparece por diseño.
- **Tipado estricto de extremo a extremo:** `searchTerm` es `Signal<string>`,
  `filteredPackages` es `Signal<WarehousePackage[]>`. No hay ningún `any`
  en toda la cadena, cumpliendo `strict: true` (Tarea 1).
- **Menos complejidad para el caso real:** al no existir petición de red
  que cancelar, `switchMap` no aporta nada aquí; `computed()` ya
  memoriza el resultado y solo recalcula cuando `searchTerm` o
  `priorityFilter` cambian, sin tener que orquestar manualmente
  `debounceTime`/`distinctUntilChanged`.
- **Dato adicional:** si en una ampliación futura la búsqueda pasara a
  consultar un backend real, sí sería correcto introducir RxJS con
  `toObservable(searchTerm).pipe(debounceTime(300), distinctUntilChanged(),
  switchMap(...))` y `takeUntilDestroyed()` — pero para el filtrado local
  de la Tarea 2/5, los Signals son la solución idiomática y más segura
  en Angular 19.
