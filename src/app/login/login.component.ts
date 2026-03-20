import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpService } from '../http.service';
import { CookieService } from 'ngx-cookie-service';
import { HttpHeaders } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  errorMessage = '';
  showPassword = false;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private ApiData: HttpService,
    private cookieService: CookieService,
    private toastr: ToastrService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  onSubmit() {
    this.submitted = true;
    if (this.loginForm.invalid) return;

    const { username, password } = this.loginForm.value;

    this.ApiData.authenticateUser('login', {
      name: username,
      password,
    }).subscribe(
      (response) => {
        const { data, message } = response as any;
        // let msg = message.charAt(0).toUpperCase() + message.slice(1);

        if (data.token) {
          // this.cookieService.set('token', data.token);
          localStorage.setItem('token', data.token);
          localStorage.setItem('user', data.firstName);
          this.toastr.success('Authenticated Successfully', 'Success');
          this.router.navigate(['/home']);
          return;
        }

        this.errorMessage = message;
        this.toastr.error(message, 'Authentication Error'); // Handles invalid username
      },
      (error) => {
        console.log(error);
        if (error.status === 401) {
          this.errorMessage = 'Wrong password';
          this.toastr.error(
            'Incorrect Username or Password',
            'Authentication Error'
          );
        } else {
          this.errorMessage = 'Login failed!';
          this.toastr.error('Login failed!', 'Server Error');
        }
      }
    );
  }
}
