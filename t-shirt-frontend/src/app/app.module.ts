import { BrowserModule } from '@angular/platform-browser';
import { NgModule, provideZoneChangeDetection } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
// import {MatTooltipModule} from '@angular/material/tooltip';
// import { CarouselModule } from 'ngx-owl-carousel-o';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LoginPageComponent } from './login-page/login-page.component';
import { AuthLayoutComponent } from './shared/layouts/auth-layout/auth-layout.component';
import { SiteLayoutComponent } from './shared/layouts/site-layout/site-layout.component';
import { RegisterPageComponent } from './register-page/register-page.component';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './shared/auth.interceptor';
import { MainPageComponent } from './main-page/main-page.component';
import { EditorPicModule } from './editor-pic/editor-pic.module';
import { ColorPickerDirective } from 'ngx-color-picker';
import { SideDesignComponent } from './side-design/side-design.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { CarouselModule } from 'ngx-owl-carousel-o';
import { PipesPipe } from './shared/pipes.pipe';
import { BackgroundDirective } from './shared/background.directive';
import { PrintCarouselComponent } from './shared/layouts/site-layout/print-carousel/print-carousel.component';
import { SizeFormatComponent } from './shared/layouts/site-layout/size-format/size-format.component';
import { ShopingPageComponent } from './shoping-page/shoping-page.component';
import { PhotoFiltersComponent } from './editor-pic/photo-filters/photo-filters.component';
// import { EditorPicComponent } from './editor-pic/editor-pic.component';
// import {MatSelectModule} from '@angular/material/select';


// import { NgbModule } from '@ng-bootstrap/ng-bootstrap';  

// import { OverlayModule } from '@angular/cdk/overlay';
// import { SwiperModule } from 'swiper/angular';



@NgModule({
  declarations: [
    AppComponent,
    LoginPageComponent,
    AuthLayoutComponent,
    SiteLayoutComponent,
    RegisterPageComponent,
    MainPageComponent,
    SideDesignComponent,
    PipesPipe,
    BackgroundDirective,
    SizeFormatComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    ColorPickerDirective,
    EditorPicModule,
    BrowserAnimationsModule,
    CarouselModule,
    ShopingPageComponent,
    PhotoFiltersComponent,
    PrintCarouselComponent,


    // SwiperModule

    // OwlModule
    // NgbModule
    // OverlayModule

    // MatTooltipModule
  ],
  // Angular 21 по умолчанию без zone.js; старый код редактора рассчитан на zone.js — включаем явно
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

