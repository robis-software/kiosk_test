import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { LoginComponent } from "./login/login.component";
import { HomeScreenComponent } from "./home-screen/home-screen.component";
import { authGuard } from "./auth/auth.guard";
import { loginRedirectGuard } from "./auth/login-redirect.guard";
import { LogsComponent } from "./logs/logs.component";
import { DashboardComponent } from "./dashboard/dashboard.component";

const routes: Routes = [
  { path: "", redirectTo: "login", pathMatch: "full" },
  { path: "login", component: LoginComponent, canActivate: [loginRedirectGuard] },
  { path: "home", component: HomeScreenComponent, canActivate: [authGuard] },
  { path: "logs", component: LogsComponent, canActivate: [authGuard] },
  { path: "dashboard", component: DashboardComponent, canActivate: [authGuard] },
  { path: "**", redirectTo: "login" },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
