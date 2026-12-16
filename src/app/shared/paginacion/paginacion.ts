import { Component, computed, input, output } from '@angular/core';

@Component({
  selector: 'app-paginacion',
  templateUrl: './paginacion.html'
})
export class Paginacion {
  readonly paginaActual = input<number>(1);
  readonly totalPaginas = input<number>(0);
  readonly totalRegistros = input<number>(0);
  readonly cantidadMostrada = input<number>(0);
  readonly etiqueta = input<string>('registros');

  readonly pageChange = output<number>();

  readonly paginas = computed<number[]>(() => {
    const total = this.totalPaginas();
    const list: number[] = [];
    for (let i = 1; i <= total; i++) {
      list.push(i);
    }
    return list;
  });

  irAPagina(pagina: number): void {
    if (pagina >= 1 && pagina <= this.totalPaginas() && pagina !== this.paginaActual()) {
      this.pageChange.emit(pagina);
    }
  }
}
