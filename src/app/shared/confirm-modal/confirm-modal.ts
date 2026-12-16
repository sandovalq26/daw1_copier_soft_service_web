import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html'
})
export class ConfirmModal {
  readonly visible = input<boolean>(false);
  readonly titulo = input<string>('¿Estás seguro?');
  readonly mensaje = input<string>('¡No podrás revertir esto!');
  readonly confirmText = input<string>('Sí, eliminarlo');
  readonly loading = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();
}
