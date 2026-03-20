import { ChangeDetectorRef, Component, EventEmitter, HostListener, Input, Output, TemplateRef, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Overlay, RepositionScrollStrategy } from '@angular/cdk/overlay';
import { NzConfigService } from 'ng-zorro-antd/core/config';
import { NzSelectComponent } from 'ng-zorro-antd/select';
import { NzTreeNodeOptions } from 'ng-zorro-antd/tree';

@Component({
  selector: 'r-select',
  templateUrl: './select.component.html',
  styleUrl: './select.component.css'
})
export class SelectComponent {

  @ViewChild('icon') newIcon!: TemplateRef<void>;

  @Input() InputType!: string
  @Input() label!: string
  @Input() type!: string
  @Input() controlName!: string
  @Input() formGroup!: FormGroup;
  @Input() Formvalidate?: boolean;
  @Input() ReadOnly: boolean = false;
  @Input() MaxCountSelect!: number
  @Input() placeholder!: string
  
  @Input() sys!:string
  @Input() Options!:any
  @Input() ItemName!: string
  @Input() Itemvalue!: string
  @Input() DisableBool!: string
  @Output() onSelect: EventEmitter<any> = new EventEmitter<any>();

  @Input() listOfSelectedValue:any[] = [];

  @ViewChild(NzSelectComponent) nzSelect!: NzSelectComponent;

  // Tree select Input

  @Input() TreeNode!: NzTreeNodeOptions | any

  

  constructor(private cdr: ChangeDetectorRef) {
    
  }

  ngAfterViewChecked() {
    this.cdr.detectChanges();
  }

  focus=false

  Onfocus(value:any){
    this.focus = value
  }

  OnChange(value:any){
    this.onSelect.emit(value)
  }

}
