import { Pipe, PipeTransform } from '@angular/core';

/** 12500 → "12 500 ֏" */
@Pipe({ name: 'money', standalone: true })
export class MoneyPipe implements PipeTransform {
  transform(value: number | null | undefined, symbol = '֏'): string {
    if (value == null) { return ''; }
    return new Intl.NumberFormat('ru-RU').format(value) + ' ' + symbol;
  }
}
