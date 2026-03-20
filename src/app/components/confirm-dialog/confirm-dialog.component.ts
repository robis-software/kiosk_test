import { Component, Input } from '@angular/core';
import { NzModalRef } from 'ng-zorro-antd/modal';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    <div>
      <p>{{ content }}</p>
    </div>
  `,
})
export class ConfirmDialogComponent {
  @Input() content = '';
  
  constructor(private modal: NzModalRef) {}

  close(result: boolean): void {
    this.modal.close(result);
  }
}
