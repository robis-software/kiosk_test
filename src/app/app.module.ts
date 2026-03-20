import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { ComponentsModule } from './components/components.module';
import { CommonModule } from '@angular/common';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { provideAnimations } from '@angular/platform-browser/animations';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { DashboardComponent } from './dashboard/dashboard.component';

import { NzModalModule } from 'ng-zorro-antd/modal';
import { NzStepsModule } from 'ng-zorro-antd/steps';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzInputNumberLegacyModule } from 'ng-zorro-antd/input-number-legacy';
import { ToastrModule } from 'ngx-toastr';
import { provideToastr } from 'ngx-toastr';
import { HomeScreenComponent } from './home-screen/home-screen.component';
import { LoginComponent } from './login/login.component';
import { NzTabsModule } from 'ng-zorro-antd/tabs';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { ModalComponent } from './components/modal/modal.component';
import { AuthInterceptor } from './auth/auth.interceptor';
// import { DropdownModule } from 'primeng/dropdown';
import { OverlayModule } from '@angular/cdk/overlay';
import { NzPopoverModule } from 'ng-zorro-antd/popover';
import { PopoverModule } from 'primeng/popover';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { OverlayPanelModule } from 'primeng/overlaypanel';
import { ReusableGridComponent } from './components/reusable-grid/reusable-grid.component';
import { PauseResumeToggleComponent } from './pause-resume-toggle/pause-resume-toggle.component';
import { LogsComponent } from './logs/logs.component';
import { TopbarComponent } from './components/topbar/topbar.component';
import { TableModule } from 'primeng/table';


@NgModule({
  declarations: [
    AppComponent,
    DashboardComponent,
    HomeScreenComponent,
    LoginComponent,
    ModalComponent,
    ReusableGridComponent,
    PauseResumeToggleComponent,
    LogsComponent,
    TopbarComponent,
  ],
  imports: [
    BrowserModule,
    CommonModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NzModalModule,
    ComponentsModule,
    NzStepsModule,
    NzInputModule,
    ToastrModule.forRoot(),
    NzFormModule,
    NzTabsModule,
    NzSelectModule,
    OverlayModule,
    NzInputNumberLegacyModule,
    NzPopoverModule,
    PopoverModule,
    OverlayPanelModule,
    TableModule,
  ],
  providers: [
    provideAnimations(),
    provideToastr(),
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true
    },
    provideAnimationsAsync(),
    providePrimeNG({
            theme: {
              preset: Aura,
                options: {
                darkModeSelector: false || 'none'
        }
            }
        })
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }