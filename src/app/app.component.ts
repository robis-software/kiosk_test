import { Component, OnInit } from '@angular/core';
import { HttpService } from './http.service';
import { NavigationEnd, Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'prosoft-apollo';
  showNavbar: boolean = true;
  Buttons: any = [];
  isLoginPage = false;

  constructor(
    private ApiData: HttpService,
    private router: Router,
    private toastr: ToastrService
  ) {
    this.router.events.subscribe(() => {
      this.showNavbar = this.router.url !== '/login'; // Hide navbar on login page
    });
  }

  ngOnInit(): void {
    this.Buttons = [
      {
        label: 'Start',
        value: 'start',
      },
      {
        label: 'End',
        value: 'end',
      },
      {
        label: 'Lower - S01',
        value: 'lower',
      },
      {
        label: 'Middle - S02',
        value: 'middle',
      },
      {
        label: 'Upper - S03',
        value: 'upper',
      },
    ];
    // detect route changes
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        // if route contains "login", hide the toggle
        this.isLoginPage = event.url.includes('login');
      });
  }

  SendActions(value: string) {
    let payload = {
      type: value,
    };
    this.ApiData.PostData('dashboard', payload).subscribe((res: any) => {
      console.log(res);
    });
  }

  // currentState: boolean = false; // Default Pause

  // onToggleChanged(state: boolean) {
  //   const action = state ? 'Resumed' : 'Paused'; // ✅ for messages
  //   const payload = { enable: String(!state) };
  //   // true → resume → enable:false
  //   // false → pause → enable:true

  //   // console.log('payload', payload);

  //   this.ApiData.PostData(`apollo/pause-resume-robo/`, payload).subscribe(
  //     (res) => {
  //       const { data } = res as any;

  //       if (data['retcode'] == 200) {
  //         this.router.navigate(['/']);
  //         this.toastr.error('Token Expired', 'Warning');
  //         localStorage.clear();
  //         return;
  //       }

  //       //  Save state only on success
  //       localStorage.setItem('isResumed', String(state));
  //       this.currentState = !state;
  //       this.toastr.success(`${action} successfully`, 'Success'); //  Success toast
  //     },
  //     (error) => {
  //       //  Revert toggle if API failed
  //       this.currentState = !state;
  //       this.toastr.error(`Failed to ${state ? 'Resume' : 'Pause'}`, 'Error'); //  Error toast
  //     }
  //   );
  // }
}
