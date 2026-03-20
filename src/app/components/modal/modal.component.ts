import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss']
})
export class ModalComponent {
  @Input() visible = false;
  @Output() visibleChange = new EventEmitter<boolean>();
  @Input() width = '60vw';
  @Input() height = 'auto';
  @Input() closable = true;

  isResizing = false;
  modalWidth = 600;
  modalHeight = 400;

  startResize(event: MouseEvent) {
    this.isResizing = true;
    event.preventDefault();
  }

  @HostListener('window:mousemove', ['$event'])
  onResize(event: MouseEvent) {
    if (this.isResizing) {
      this.modalWidth = event.clientX - 100;
      this.modalHeight = event.clientY - 100;
    }
  }

  @HostListener('window:mouseup')
  stopResize() {
    this.isResizing = false;
  }

  closeModal() {
    this.visibleChange.emit(false);
  }
}
