import { Component } from "@angular/core";
import { HttpService } from "../../http.service";
import { NavigationEnd, Router } from "@angular/router";
import { ToastrService } from "ngx-toastr";
import { filter } from "rxjs";
import { NzModalService } from "ng-zorro-antd/modal";

@Component({
  selector: "app-topbar",
  templateUrl: "./topbar.component.html",
  styleUrl: "./topbar.component.css",
})
export class TopbarComponent {
  username = localStorage.getItem("firstName");
  showNavbar: boolean = true;
  isLoginPage = false;

  constructor(
    private ApiData: HttpService,
    private router: Router,
    private toastr: ToastrService,
    private modal: NzModalService
  ) {}

  ngOnInit() {
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe((event: any) => {
      // if route contains "login", hide the toggle
      this.isLoginPage = event.url.includes("login");
    });
  }

  getUserInitial(): string {
    return this.username?.charAt(0)?.toUpperCase() || "?";
  }
  confirmDelete(): void {
    this.modal.confirm({
      nzTitle: "Confirm Logout",
      nzContent: "Are you sure you want Logout?",
      nzOkText: "Yes",
      nzCancelText: "No",
      nzOnOk: () => this.logout(),
      nzStyle: {
        top: "20rem",
        maxWidth: "40vw",
      },
    });
  }

  logout() {
    this.ApiData.GetData("logout").subscribe((res: any) => {
      console.log("logout submitted");
    });
    localStorage.clear();
    this.router.navigate(["/login"]);
  }

  home() {
    this.router.navigate(["/home"]);
  }

  dashboard() {
    this.router.navigate(["/dashboard"]);
  }

  logs() {
    this.router.navigate(["/logs"]);
  }
}
