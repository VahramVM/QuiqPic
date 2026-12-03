import { Component, OnInit } from '@angular/core';
import { AuthServices } from './shared/layouts/servises/services';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {

  constructor(private auth: AuthServices) { }

  ngOnInit() {
    this.auth.refreshMe();
  }
}
