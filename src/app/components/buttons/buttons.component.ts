import { Component, Input } from '@angular/core';

@Component({
  selector: 'r-buttons',
  templateUrl: './buttons.component.html',
  styleUrl: './buttons.component.css'
})
export class ButtonsComponent {

  @Input() BtnType!: string
  @Input() BtnDisabled!: boolean
  @Input() TypeDialog!: string
  @Input() btnname!: string
}
