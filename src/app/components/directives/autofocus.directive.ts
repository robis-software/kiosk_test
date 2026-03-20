// autofocus.directive.ts
import { Directive, ElementRef, Input, OnInit, AfterViewInit } from '@angular/core';

@Directive({
  selector: '[autofocus]'
})
export class AutofocusDirective implements AfterViewInit {
  @Input() autofocus: boolean = true;
  @Input() focusDelay: number = 0;

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    if (this.autofocus) {
      setTimeout(() => {
        this.el.nativeElement.focus();
      }, this.focusDelay);
    }
  }
}