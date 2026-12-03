import { Injectable } from '@angular/core';
import { OrderDatas } from '../../interface';

/** Данные дизайна, которые редактор передаёт на страницу оформления заказа */
@Injectable({
  providedIn: 'root'
})
export class OrderDatasService {

  public orderDatas: OrderDatas = {
    productTypeName: '',
    brendName: '',
    productColor: '',
    colorDefoult: '',
    productSize: ''
  };

  /** PNG: как выглядит футболка с принтом */
  public imageSrc: string = '';
  /** SVG: файл для печати (без футболки) */
  public printImage: string = '';
  /** Формат печати: A3 / A4 / A5 / A6 */
  public format: string = 'A4';

  public defaultDatas(): void {
    this.orderDatas.productTypeName = '';
    this.orderDatas.brendName = '';
    this.orderDatas.productColor = '';
    this.orderDatas.colorDefoult = '';
    this.orderDatas.productSize = '';
    this.imageSrc = '';
    this.printImage = '';
  }

  public hasDesign(): boolean {
    return !!this.imageSrc && !!this.printImage;
  }
}
