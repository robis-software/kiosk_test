// submit-on-enter.directive.ts
import { Directive, HostListener, Output, EventEmitter } from '@angular/core';

@Directive({
  selector: '[submitOnEnter]'
})
export class SubmitOnEnterDirective {
  @Output() submitOnEnter = new EventEmitter();

  @HostListener('keydown.enter', ['$event'])
  onEnter(event: KeyboardEvent) {
    event.preventDefault();
    this.submitOnEnter.emit();
  }
}