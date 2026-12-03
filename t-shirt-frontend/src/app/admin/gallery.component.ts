import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from './admin.service';
import { Material } from '../shared/classes/material.service';

/** Галерея картинок для принтов, разбитая по темам */
@Component({
  selector: 'app-admin-gallery',
  standalone: true,
  imports: [FormsModule],
  styleUrls: ['./admin.scss'],
  template: `
  <h4>Галерея картинок</h4>
  <div class="panel">
    <b>Загрузить картинки</b>
    <div class="form-grid">
      <div class="input-field">
        <input id="th" [(ngModel)]="uploadTheme" list="themes-list">
        <label for="th" class="active">Тема (новая или существующая)</label>
        <datalist id="themes-list">@for (t of themes; track t) { <option [value]="t"></option> }</datalist>
      </div>
      <div style="padding-top:20px">
        <input type="file" multiple accept="image/png,image/jpeg,image/webp,image/svg+xml,image/gif" (change)="files = list($event)">
      </div>
    </div>
    <p class="hint">Лучше всего подходят PNG с прозрачным фоном или SVG. Можно выбрать сразу много файлов.</p>
    <button class="btn teal" (click)="upload()" [disabled]="busy || !files.length || !uploadTheme.trim()">
      <i class="material-icons left">cloud_upload</i>Загрузить {{ files.length || '' }}
    </button>
  </div>

  <p>
    <span class="chip chip-filter" [class.on]="!theme" (click)="theme = ''">Все ({{ images.length }})</span>
    @for (t of themes; track t) {
      <span class="chip chip-filter" [class.on]="theme === t" (click)="theme = t">{{ t }} ({{ count(t) }})</span>
    }
    @if (theme) { <button class="btn-flat btn-small" (click)="rename()"><i class="material-icons left">edit</i>Переименовать тему</button> }
  </p>

  <div class="panel">
    <div class="gallery">
      @for (img of filtered; track img.id) {
        <div class="item" [class.off]="!img.active">
          <img [src]="img.imageSrc" alt="">
          <small class="muted">{{ img.name }}</small>
          <div class="row-actions" style="justify-content:center;margin-top:4px">
            <button class="btn-small grey" (click)="toggle(img)" [title]="img.active ? 'Скрыть' : 'Показать'">
              <i class="material-icons">{{ img.active ? 'visibility' : 'visibility_off' }}</i></button>
            <button class="btn-small red" (click)="remove(img)" title="Удалить"><i class="material-icons">delete</i></button>
          </div>
        </div>
      } @empty { <p class="muted">Картинок нет</p> }
    </div>
  </div>`,
})
export class AdminGalleryComponent implements OnInit {
  private api = inject(AdminService);
  images: any[] = [];
  themes: string[] = [];
  theme = '';
  uploadTheme = '';
  files: File[] = [];
  busy = false;

  get filtered() { return this.theme ? this.images.filter((i) => i.name === this.theme) : this.images; }
  count(t: string) { return this.images.filter((i) => i.name === t).length; }
  list(e: Event): File[] { return Array.from((e.target as HTMLInputElement).files || []); }

  ngOnInit() { this.load(); }
  load() {
    this.api.images().subscribe((l) => {
      this.images = l;
      this.themes = [...new Set(l.map((i) => i.name))];
    });
  }

  upload() {
    const fd = new FormData();
    fd.append('name', this.uploadTheme.trim());
    this.files.forEach((f) => fd.append('images', f));
    this.busy = true;
    this.api.addImages(fd).subscribe({
      next: (added) => { this.busy = false; this.files = []; Material.mat(`Загружено: ${added.length}`); this.theme = this.uploadTheme.trim(); this.load(); },
      error: (e) => { this.busy = false; Material.mat(e.error?.message || 'Ошибка загрузки'); },
    });
  }

  toggle(img: any) {
    const fd = new FormData();
    fd.append('active', String(!img.active));
    this.api.updateImage(img.id, fd).subscribe((u) => Object.assign(img, u));
  }

  remove(img: any) {
    if (!confirm('Удалить картинку?')) { return; }
    this.api.deleteImage(img.id).subscribe(() => this.load());
  }

  rename() {
    const to = prompt('Новое название темы', this.theme)?.trim();
    if (!to || to === this.theme) { return; }
    this.api.renameTheme(this.theme, to).subscribe(() => { this.theme = to; this.load(); });
  }
}
