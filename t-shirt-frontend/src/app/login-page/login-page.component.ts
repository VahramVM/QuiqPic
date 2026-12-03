import { Component, OnInit } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { AuthServices } from '../shared/layouts/servises/services';
import { Subscription } from 'rxjs';
import { Router, ActivatedRoute, Params } from '@angular/router';
import { Material } from '../shared/classes/material.service';

// import {MAT_TOOLTIP_DEFAULT_OPTIONS, MatTooltipDefaultOptions} from '@angular/mate'


@Component({
  standalone: false,
  selector: 'app-login-page',
  templateUrl: './login-page.component.html',
  styleUrls: ['./login-page.component.scss']
})
export class LoginPageComponent implements OnInit {

  form: FormGroup;
  aSub: Subscription;

  constructor(private auth: AuthServices, private router: Router, private route: ActivatedRoute) { }

  ngOnInit(): void {

    this.form = new FormGroup({
      email: new FormControl(null, [Validators.required, Validators.email]),
      password: new FormControl(null, [Validators.required, Validators.minLength(6)])
    })

    this.route.queryParams.subscribe((params:Params) => {
      //  this.router.navigate(['/login'], {
      //   queryParams: {
      //     registered: true
      //   }
      // }),
      console.log(params['registered']);

      if (params['registered']) {
        console.log(params);
        Material.mat('Аккаунт создан. Теперь войдите');
        // alert('Created. Now you can login');

      } else if (params['accessDenied']) {
        Material.mat('Сначала войдите в аккаунт');
        // alert('first log in to the system ');

      }
    })
  }

   ngOnDestroy(): void {
    if (this.aSub) {
      this.aSub.unsubscribe()
    }

  }

  public onSubmit(): void {
    this.form.disable();
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/main';
    this.aSub = this.auth.login(this.form.value).subscribe({
      next: () => this.router.navigateByUrl(returnUrl),
      error: (error) => {
        Material.mat(error.error?.message || 'Не удалось войти');
        this.form.enable();
      }
    });
  }
}
