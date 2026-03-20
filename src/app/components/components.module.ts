import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonsComponent } from './buttons/buttons.component';
import { SelectComponent } from './select/select.component';

import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzTreeSelectModule } from 'ng-zorro-antd/tree-select';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { provideNzI18n, en_US, hi_IN, ta_IN } from 'ng-zorro-antd/i18n';
import { LoaderComponent } from './loader/loader.component';
import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { ModalComponent } from './modal/modal.component';
import { SubmitOnEnterDirective } from './directives/submit-on-enter.directive';
import { AutofocusDirective } from './directives/autofocus.directive';
// import { TopbarComponent } from './topbar/topbar.component';



@NgModule({
  declarations: [
    ButtonsComponent,
    SelectComponent,
    LoaderComponent,
    ConfirmDialogComponent,
    SubmitOnEnterDirective,
    AutofocusDirective,
    // TopbarComponent,
  ],
  exports:[
    ButtonsComponent,
    SelectComponent,
    LoaderComponent
  ],
  imports: [
    CommonModule,
    NzSelectModule,
    NzTreeSelectModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    provideNzI18n(en_US)
  ],
})
export class ComponentsModule { }
