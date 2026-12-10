import { Component, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
// fabric подключается глобально (src/vendor/fabric-5.3.0-full.js в angular.json)
import { DataService } from '../shared/layouts/servises/data.service';
import { OrderDatasService } from '../shared/layouts/servises/order-datas.service';
import { Injectable } from '@angular/core';
import { SiteLayoutComponent } from '../shared/layouts/site-layout/site-layout.component';
import { Products } from '../shared/interface';
import { ProdutsService } from '../shared/layouts/servises/products.service';
import { MockupRenderer, loadImage } from '../shared/mockup/mockup-engine';
import { PrintWarp } from '../shared/mockup/print-warp';

// var svgToMiniDataURI = require('mini-svg-data-uri');
// import 'jquery';
// import { SiteLayoutComponent } from '../ass'


declare var Caman: any;
declare const fabric: any;
declare const $: any;


@Injectable({
  providedIn: 'root',
})

@Component({
  standalone: false,
  selector: 'app-editor-pic',
  templateUrl: './editor-pic.component.html',
  styleUrls: ['./editor-pic.component.scss']
})

// @HostListener('window:resize', ['$event'])


export class EditorPicComponent implements AfterViewInit {
  @ViewChild('htmlCanvas') htmlCanvas: ElementRef;

  // @ViewChild('htmlCanvas') htmlCanvas1: ElementRef;

  // @HostListener('window:resize', ['$event'])
  public canvas: any;
  // private canvas1: any;

  public props = {

    canvasFill: null,
    drawFill: 'green',
    canvasImage: 'assets/img/Trafaret3.1.png',
    id: null,
    opacity: null,
    fill: null,
    fontSize: null,
    charSpacing: null,
    fontWeight: null,
    fontStyle: null,
    textAlign: null,
    fontFamily: null,
    distance: null,
    TextDecoration: '',
    diametr: 300,
    curvedTextLeft: null,
    curvedTextTop: null,
    textCurved: 1,
    inputDisabled: null,
    textStraight: null,
    brandName: '',
  };

  // public canvasHtml;
  // public canvasHtml1;
  public textString: string = '';
  public url: string | ArrayBuffer = '';
  public scaleKey: number;
  public objectType: boolean = false;


  onResize(event) {
    // --!
    this.canvas.setWidth(this.siteLayout.canvasHtmlWidth);
    this.canvas.setHeight(this.siteLayout.canvasHtmlHeight);
    // this.canvas.backgroundImage = null;
    this.setCanvasImage();
    this.canvas.renderAll();
    console.log('resizzeeee');

    // this.canvas1.setWidth(this.siteLayout.canvasHtmlWidth);
    // this.canvas1.setHeight(this.siteLayout.canvasHtmlHeight);
    // this.setCanvasImage1();
    // this.canvas1.renderAll();
  }



  // public sizeCanvas: { width: number, height: number } = {
  //   // left: 350,
  //   width:  430, 
  //   height: 530
  // };




  public json: string;
  public textEditor: boolean = false;
  public figureEditor: boolean = false;
  public selected: any;

  public disableBtn: boolean = false;
  public canvasCount: number = 0;
  public canvasCountPNJ: number = 0;

  //delate button on pictures
  public left: number = 10;
  public top: number = -11;
  public widthHeight: number = 10;

  public value: string = null;
  public id: string = '';
  public filterName: string = '';

  public imageCoordy: number = null;

  public imageCoordxx: number = null;
  public imageCoordyy: number = null;
  public reqImage: string = null;
  public reqImage1: string = null;

  public linkk: boolean = false;
  public drawObject: object = null;

  // public objWidthLimit = 170;
  // public objHeightLimit = 170;

  // public test = null;
  public path = null;
  // public svg_text: string = null;
  public intCountText: number = null;

  // public imageFilter = null;
  public textPadding: number = 15;
  public image: string;
  public objectTypeImage: string = null;
  public window: number;


  // public checked = false;

  public shadow = {
    color: 'rgba(0, 0, 0, 1)',
    blur: 70,
    offsetX: 10,
    offsetY: 10,
    opacity: 0.7,
    fillShadow: true,
    strokeShadow: true
  }

  public shadowPNJ = {
    color: 'rgba(0, 0, 0, 1)',
    blur: 70,
    offsetX: 10,
    offsetY: 10,
    opacity: 0.7,
    affectStroke: false
  }

  public shadowFigur = {
    color: 'rgba(0, 0, 0, 1)',
    blur: 10,
    offsetX: 5,
    offsetY: 5,
    opacity: 0.7,
    affectStroke: false
  }


  public shadowTEXT = {
    color: 'rgba(0, 0, 0, 1)',
    blur: 4,
    offsetX: 5,
    offsetY: 5,
    opacity: 0.7,
    affectStroke: false
  }

  public a: number;
  public b: number;
  public c: number;
  public d: number;

  private imageEditor: boolean = false;



  constructor(private siteLayout: SiteLayoutComponent,
    private element: ElementRef,
    private dataService: DataService,
    private orderDatas: OrderDatasService,
    private productsService: ProdutsService
  ) {

    this.window = window.innerWidth;

    this.productsService.fetch().subscribe(
      (res: Products[]) => {
        this.props.canvasImage = res[1].type;
      }
    );

    // this.props.canvasImage = this.productsService.;
    this.scaleKey = this.dataService.scaleKey;


    this.a = dataService.formatTopKey;

    this.dataService.formatTop.subscribe(
      res => this.a = res
    );

    this.b = dataService.sizePrintKey;

    this.dataService.formatA4Horizontal.subscribe(
      res => this.b = res
    );

    this.c = dataService.formatWithHeight;

    this.dataService.formatA4Vertical.subscribe(
      res => this.c = res
    );

    this.d = dataService.scaleKey;

    this.dataService.scaleKeyy.subscribe(

      res => this.d = res
    );

    // this.dataService.canvasCount1.subscribe(

    //   res => this.canvasCount = res      
    // );

    $(document).on('click', ".deleteBtn", (event) => {

      this.removeSelected();
      this.siteLayout.isOpasity = false
      this.siteLayout.isOpasity1 = true

    });

  }
  


  ngAfterViewInit(): void {
    // setup front side canvas
    // this.props.canvasImage = this.siteLayout.firstBackCanvasImage;


    // this.canvas1 = new fabric.Canvas(this.htmlCanvas.nativeElement);
    // this.canvas1.add(new fabric.Circle({ radius: 30, fill: '#f55', top: 100, left: 100 }));
    // this.canvas1.setBackgroundImage(this.htmlCanvas.nativeElement, this.canvas1.renderAll.bind(this.canvas1));


    this.canvas = new fabric.Canvas(this.htmlCanvas.nativeElement, {
      hoverCursor: 'pointer',
      selection: true,
      selectionBorderColor: 'blue',
      preserveObjectStacking: true,
      selectionDashArray: [7, 6],
    });

    this.canvas.setWidth(this.siteLayout.canvasHtmlWidth);
    this.canvas.setHeight(this.siteLayout.canvasHtmlHeight);
    this.installPrintWarp();
    this.canvas.renderAll();

    // this.canvas1 = new fabric.Canvas(this.htmlCanvas1.nativeElement, {
    //   hoverCursor: 'pointer',
    //   selection: true,
    //   selectionBorderColor: 'blue',
    //   preserveObjectStacking: true,
    // });

    let numLeft = this.left;
    let numTop = this.top;

    this.canvas.on({


      'after:render': (e) => {

        this.canvas.calcOffset();

      },

      'object:moving': (e) => {

        let obj = e.target;
        obj.setCoords();
        obj.saveState();
        let matrix = e.target.calcTransformMatrix();
        let imageCoordx = matrix[4];
        let imageCoordy = matrix[5];
        console.log(imageCoordy);

        this.siteLayout.imageCoordy = Math.floor(imageCoordy);
        this.siteLayout.imageCoordx = Math.floor(imageCoordx);
        let moveSizeLimit = this.canvas.width / this.b;
        let cornerSize = this.canvas.width / 40;
        let sumLeft = obj.getBoundingRect().left;
        let sumTop = obj.getBoundingRect().top;
        let sumWidth = obj.getBoundingRect().width;
        let sumHeight = obj.getBoundingRect().height;
        let Delta = this.canvas.height - 2 * (moveSizeLimit + cornerSize) - (this.canvas.width - 2 * (moveSizeLimit + cornerSize)) * this.dataService.formatWithHeight;
        let formatWidth = (this.canvas.width) - 2 * (moveSizeLimit + cornerSize);
        let formatHeight = formatWidth * this.dataService.formatWithHeight;
        let angle = Math.abs(((this.canvas.getActiveObject().angle) * Math.PI) / 180);
        let cos = Math.abs(Math.cos(angle));

        // if (obj.height > obj.canvas.height || obj.width > obj.canvas.width) {
        //   obj.originY;
        //   obj.originX;
        // }

        // top-left  corner
        console.log('fromEditor', this.dataService.sizePrintKey, this.b, this.d);


        this.keepInZone(obj, 'move');
        matrix = obj.calcTransformMatrix();
        imageCoordx = matrix[4];
        imageCoordy = matrix[5];

        $(".deleteBtn").remove();
        $(".distance").remove();
        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2)

        // addDistancePoint(imageCoordy, imageCoordy);
        this.addArrow(imageCoordy, 2);

        // addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll()

      },

      'object:scaling': (e) => {


        let obj = e.target;
        // this.dataService.scaleKey = obj.scaleX;
        // console.log(obj.scaleX, obj.scaleY);

        obj.setCoords();
        obj.saveState();
        let cornerSize = this.canvas.width / 40;
        let moveSiseLimit = this.canvas.width / this.dataService.sizePrintKey;
        let sumLeft = obj.getBoundingRect().left;
        let sumTop = obj.getBoundingRect().top;
        let sumWith = obj.getBoundingRect().width;
        let sumHeight = obj.getBoundingRect().height;

        let matrix = e.target.calcTransformMatrix();
        let imageCoordx = matrix[4];
        let imageCoordy = matrix[5];

        let angle = Math.abs(((this.canvas.getActiveObject().angle) * Math.PI) / 180);
        let activeObject = this.canvas.getActiveObject();
        let nerqnadzic = Math.sqrt(Math.pow(activeObject.width, 2) + Math.pow(activeObject.height, 2));
        let cos = Math.abs(Math.cos(angle));
        let sin = Math.abs(Math.sin(angle));
        let formatWidth = (this.canvas.width) - 2 * (moveSiseLimit + cornerSize);
        let formatHeight = formatWidth * this.dataService.formatWithHeight;
        let moveSizeLimit = this.canvas.width / this.dataService.sizePrintKey;
        let Delta = this.canvas.height - 2 * (moveSizeLimit + cornerSize) - (this.canvas.width - 2 * (moveSizeLimit + cornerSize)) * this.dataService.formatWithHeight;



        this.keepInZone(obj, 'transform');
        matrix = obj.calcTransformMatrix();
        imageCoordx = matrix[4];
        imageCoordy = matrix[5];

        obj.minScaleLimit = 0.02;

        $(".deleteBtn").remove();
        $(".distance").remove();
        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2)

        // addDistancePoint(imageCoordy, imageCoordy);
        this.addArrow(imageCoordy, 2);

        // addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll()


      },

      'object:modified': (e) => {

        let obj = e.target;
        obj.setCoords();
        obj.saveState();
        let matrix = e.target.calcTransformMatrix();
        let boundingRect = obj.getBoundingRect(true);
        let imageCoordx = matrix[4];
        let imageCoordy = matrix[5];
        let moveSizeLimit = this.canvas.width / this.dataService.sizePrintKey;
        let cornerSize = this.canvas.width / 40;
        let sumLeft = obj.getBoundingRect().left;
        let sumTop = obj.getBoundingRect().top;
        let sumWidth = obj.getBoundingRect().width;
        let sumHeight = obj.getBoundingRect().height;
        let Delta = this.canvas.height - 2 * (moveSizeLimit + cornerSize) - (this.canvas.width - 2 * (moveSizeLimit + cornerSize)) * this.dataService.formatWithHeight;


        this.keepInZone(obj, 'move');
        matrix = obj.calcTransformMatrix();
        imageCoordx = matrix[4];
        imageCoordy = matrix[5];

        this.siteLayout.imageCoordy = Math.floor(imageCoordy);
        this.siteLayout.imageCoordx = Math.floor(imageCoordx);


        $(".distance").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrow(imageCoordy, 2)

        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2);

        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();
      },

      'selection:created': (e) => {
        let obj = e.target || e.selected?.[0] || this.canvas.getActiveObject();
        if (!obj) { return; }

        // let sumTop = obj.getBoundingRect().top;
        // let sumWith = obj.getBoundingRect().width;
        // let sumHeight = obj.getBoundingRect().height;
        // let formatWidth = (this.canvas.width) - 2 * (1);

        // let angle = Math.abs(((this.canvas.getActiveObject().angle) * Math.PI) / 180);
        // let activeObject = this.canvas.getActiveObject();
        // let cos = Math.abs(Math.cos(angle));

        // if (activeObject.angle === 0 || activeObject.angle === 180) {
        //   this.canvas.getObjects().filter((o) => {
        //     if (o.get('type') === 'i-text') {
        //       activeObject.scaleX = formatWidth / (activeObject.width / (cos * 0.2));
        //       activeObject.scaleY = formatWidth / (activeObject.width / (cos * 0.2));
        //     } else if (sumWith > formatWidth) {
        //       activeObject.scaleX = formatWidth / (activeObject.width);
        //       activeObject.scaleY = formatWidth / (activeObject.width);
        //     }
        //   }) }

        // this.dataService.canvasSelect = true;

        // var mouse = this.canvas.getPointer(e.memo);
        //  const x = mouse.x;
        //  const y = mouse.y;  

        //   e.target.set({
        //     lockScalingX: true,
        //     lockScalingY: true
        // });
        obj.setCoords();
        obj.saveState();


        $(".deleteBtn").remove();

        // console.log('selected');
        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);

        $(".distance").remove();
        let matrixx = obj.calcTransformMatrix();
        let imageCoordxx = matrixx[4];
        let imageCoordyy = matrixx[5];
        // addDistancePoint(imageCoordyy, imageCoordxx);
        this.addArrow(imageCoordyy, 2)

        $(".distanceY").remove();
        let matrixxx = obj.calcTransformMatrix();
        let imageCoordxxx = matrixxx[4]
        let imageCoordyyy = matrixxx[5]
        // addDistancePoint(imageCoordyyy, imageCoordxxx);
        this.addArrowUp(imageCoordxxx, 2)

        let matrix = obj.calcTransformMatrix();
        var imageCoordx = matrix[4];
        var imageCoordy = matrix[5];
        this.siteLayout.imageCoordy = Math.floor(imageCoordy);
        this.siteLayout.imageCoordx = Math.floor(imageCoordx);

        let imgWith = obj.width * obj.scaleX;
        let imgHeight = obj.height * obj.scaleY;
        this.siteLayout.imgWith = Math.floor(imgWith);
        this.siteLayout.imgHeigt = Math.floor(imgHeight);


        this.selected = obj.type;
        obj.hasRotatingPoint = true;
        obj.transparentCorners = false;
        obj.cornerColor = '#FF7F50';
        // e.target.bringToFront()
        // this.canvas.getActiveObject()
        this.canvas.renderAll()
        this.resetPanels();

        this.getOpacity();
        this.getDistance();
        obj.setCoords();
        obj.saveState();

        if (obj.type !== 'group' && obj) {

          this.getId();
          this.getOpacity();
          this.getDistance();

          switch (obj.type) {
            case 'rect':
            case 'circle':
            case 'triangle':
              this.figureEditor = true;
              this.getFill();
              break;
            case 'i-text':
              this.textEditor = true;
              // this.getLineHeight();
              // this.getCharSpacing();
              this.getBold();
              this.getFill();
              this.getTextDecoration();
              this.getTextAlign();
              this.getFontFamily();
              this.bringToFront()
              // this.sendToBack()
              // this.getLineHeight();
              this.getCharSpacing();
              this.getFontSize();
              break;
            case 'image':
              this.getOpacity();
              this.getDistance();
              break;
          }
        }

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2)

        // addDistancePoint(imageCoordy, imageCoordy);
        this.addArrow(imageCoordy, 2);

        // addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();

        if (this.canvasCount !== 0) {
          this.dataService.canvasSelect = true;
        }

      },



      // 'selection:created': (e) => {

      //   if (this.canvasCount !== 0) {
      //     this.dataService.canvasSelect = true;
      //   }
      // },

      'before:selection:cleared': (e) => {

        if (this.canvasCount !== 0) {
          this.dataService.canvasSelect = true;
        }
        $(".deleteBtn").remove();
        $(".distance").remove();

      },

      'selection:updated': (e) => {

        let obj = e.target || e.selected?.[0] || this.canvas.getActiveObject();
        if (!obj) { return; }

        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);

        $(".distance").remove();
        let matrixx = obj.calcTransformMatrix();
        var imageCoordx = matrixx[4]
        var imageCoordy = matrixx[5]
        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrow(imageCoordy, 2);

        $(".distanceY").remove();
        let matrixxx = obj.calcTransformMatrix();
        var imageCoordx = matrixxx[4]
        var imageCoordy = matrixxx[5]

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2)

        let matrix = obj.calcTransformMatrix();
        var imageCoordx = matrix[4];
        var imageCoordy = matrix[5];
        this.siteLayout.imageCoordy = Math.floor(imageCoordy);
        this.siteLayout.imageCoordx = Math.floor(imageCoordx);

        let imgWith = obj.width * obj.scaleX;
        let imgHeight = obj.height * obj.scaleY;
        this.siteLayout.imgWith = Math.floor(imgWith);
        this.siteLayout.imgHeigt = Math.floor(imgHeight);


        this.selected = obj.type;
        obj.hasRotatingPoint = true;
        obj.transparentCorners = false;
        obj.cornerColor = '#FF7F50';
        // e.target.bringToFront()
        // this.canvas.getActiveObject()
        this.resetPanels();

        this.getOpacity();
        this.getDistance();


        if (obj.type !== 'group' && obj) {

          this.getId();
          this.getOpacity();
          this.getDistance();

          switch (obj.type) {
            case 'rect':
            case 'circle':
            case 'triangle':
              this.figureEditor = true;
              this.getFill();
              break;
            case 'i-text':
              this.textEditor = true;
              // this.getLineHeight();
              // this.getCharSpacing();
              this.getBold();
              this.getFill();
              this.getTextDecoration();
              this.getTextAlign();
              this.getFontFamily();
              this.bringToFront()
              // this.sendToBack()
              // this.getLineHeight();
              this.getCharSpacing();
              this.getFontSize();

              break;
            case 'image':
              this.getOpacity();
              this.getDistance();

              break;
          }
        }

        $(".distance").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrow(imageCoordy, 2)

        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2);

        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();

      },

      'mouse:up:before': (e) => {

        console.log('mouse:down');

      },

      'selection:cleared': (e) => {

        this.dataService.canvasSelect = false;

        $(".deleteBtn").remove();
        $(".distance").remove();


        let obj = e.target
        // console.log('cleared');
        this.selected = null;
        this.resetPanels();
        // console.log('clear');
        this.siteLayout.imageCoordx = null;
        this.siteLayout.imageCoordy = null;
        this.siteLayout.imgWith = null;
        this.siteLayout.imgHeigt = null;

      },

      'object:rotating': (e) => {
        const obj = e.target;
        obj.setCoords();
        obj.saveState();
        let matrix = e.target.calcTransformMatrix();
        const angle = Math.abs(((this.canvas.getActiveObject().angle) * Math.PI) / 180);
        const sumWidth = obj.getBoundingRect().width;
        const sumHeight = obj.getBoundingRect().height;
        let imageCoordx = matrix[4];
        let imageCoordy = matrix[5];
        const activeObject = this.canvas.getActiveObject();
        // const nerqnadzicc = Math.sqrt(Math.pow(this.canvas.getActiveObject().width, 2) + Math.pow(this.canvas.getActiveObject().height, 2))
        const cos = Math.abs(Math.cos(angle));
        const sin = Math.abs(Math.sin(angle));

        const formatWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
        const formatHeight = formatWidth * this.c;
        this.keepInZone(obj, 'transform');
        matrix = obj.calcTransformMatrix();
        imageCoordx = matrix[4];
        imageCoordy = matrix[5];

        $(".distance").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrow(imageCoordy, 2)

        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2);

        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();

      },

      'path:created': (e) => {

        const obj = e.target;
        this.canvasCount += 1;

        this.canvas.isDrawingMode = false;
        // this.canvas.on('mouse:up', () => this.canvas.setActiveObject());
        // console.log(this.canvas.item(this.canvasCount - 1));

        this.canvas.getObjects().indexOf(e.target)
        // this.canvas.setActiveObject(this.canvas.item(this.canvasCount- 1));
        this.selectItemAfterAdded(this.canvas.item(this.canvasCount - 1));
        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();
      },

      'before:transform': (e) => {
        const obj = e.transform?.target;
        const zone = this.getPrintZone();
        if (obj && zone && this.isInZone(obj, zone)) {
          obj._lastInZone = this.snapshotState(obj);
        }
      },

      'object:added': (e) => {
        let obj = e.target;
        obj.setCoords();
        obj.saveState();
        var matrix = e.target.calcTransformMatrix();
        let imageCoordx = matrix[4];
        let imageCoordy = matrix[5];

        // this.canvas.getObjects().filter((o) => {
        //   if (o.get('type') === 'i-text') {
        //     this.imgPadding = 2800 / this.props.diametr
        //   }
        // })

        $(".deleteBtn").remove();
        // console.log('added');


        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrow(imageCoordy, 2)

        $(".distanceY").remove();

        // addDistancePoint(imageCoordy, imageCoordx);
        this.addArrowUp(imageCoordx, 2);

        this.addDeleteBtn(obj.oCoords.mb.x, obj.oCoords.mb.y);

        obj.setCoords();
        obj.saveState();
        this.canvas.renderAll();

      },



    });

    // --!


    // this.canvas1.setWidth(this.siteLayout.canvasHtmlWidth);
    // this.canvas1.setHeight(this.siteLayout.canvasHtmlHeight);
    // this.canvas1.renderAll();
    // get references to the html canvas element & its context
    this.canvas.on('mouse:down', (e) => {
      const canvasElement: any = document.getElementById('canvas');
    });

    // this.canvas1.on('mouse:down', (e) => {
    //   const canvasElement: any = document.getElementById('canvas');
    // });

    this.canvas.on('mouse:over', () => {

      const color = this.props.drawFill;

      this.canvas.freeDrawingBrush.color = color;

      // alert("mouse up!");
      // this.canvas.add(refRect);
      // isMouseDown = false;
      // freeDrawing=false; // **Disables line drawing
    });

  }


  public defoultUpdate(): void {

    $('.owl-theme').on('changed.owl-carousel', (event) => {
      var current = event.item.index;
      this.id = $(event.target).find(".owl-item").eq(current).find("img").attr('id');
    })

  }
  /*------------------------Block elements------------------------*/

  // Block "Size"

  // changeSize() {
  //   this.canvas.setWidth(this.siteLayout.canvasHtml);
  //   this.canvas.setHeight(500);
  //   this.canvas.renderAll()

  // }

  // Block "Add text"



  // resizeEbiten(iframe, parentId, aspectRatio) {
  //   let parent = document.getElementById(parentId);
  //   let w = parent.clientWidth;
  //   iframe.width = w;
  //   iframe.height = w * aspectRatio;
  //   iframe.contentWindow.addEventListener('resize', () => {
  //     let w = parent.clientWidth;
  //     iframe.width = w;
  //     iframe.height = w * aspectRatio;
  //   });
  // }

  public canvasDrawing(target): void {


    $(document).on('click', ".deleteBtn", (event) => {

      event.stopImmediatePropagation()
      this.canvasCount -= 1;

      console.log(this.canvasCount);
      if (this.canvasCount === 0) {
        // this.siteLayout.isOpasity=true;
        $('.owl-nav').show();
        $(".canvas").css("z-index", 0);
        this.disableBtn = false;
        this.siteLayout.toggle = false;
        console.log('delete---');

      }
      const activeObject = this.canvas.getActiveObject();
      const activeGroup = this.canvas.getActiveObjects();
      if (activeObject) {
        this.canvas.remove(activeObject);
        $(".deleteBtn").remove();

        // this.textString = '';
      } else if (activeGroup) {
        this.canvas.discardActiveObject();
        const self = this;
        activeGroup.forEach((object) => {
          self.canvas.remove(object);
        });
      }
    });



    switch (target) {

      case "select":
        this.canvas.isDrawingMode = false;

        break;
      case "erase":
        this.canvas.freeDrawingBrush = new fabric.EraserBrush(this.canvas);
        this.canvas.freeDrawingBrush.width = 10;
        this.canvas.isDrawingMode = true;
        break;
      case "undo":
        this.canvas.freeDrawingBrush = new fabric.EraserBrush(this.canvas);
        this.canvas.freeDrawingBrush.width = 10;
        this.canvas.isDrawingMode = true;
        break;
      case "draw":
        let color = this.props.drawFill;
        console.log(color);
        this.siteLayout.toggle = true;
        this.canvas.freeDrawingBrush = new fabric.PencilBrush(this.canvas);
        this.drawObject = this.canvas.freeDrawingBrush;
        this.canvas.freeDrawingBrush.color = color;
        this.canvas.freeDrawingBrush.width = 4;
        this.canvas.isDrawingMode = true;
        this.canvas.renderAll();
        this.selectItemAfterAdded(this.canvas.item(0))
        break;
      case "spray":
        let colorSpray = this.props.drawFill;
        this.siteLayout.toggle = true;
        this.canvas.freeDrawingBrush = new fabric.SprayBrush(this.canvas);
        this.canvas.freeDrawingBrush.color = colorSpray;
        this.canvas.freeDrawingBrush.width = 15;
        this.canvas.isDrawingMode = true;
        // this.canvas.setActiveObject(Object[0]);
        this.selectItemAfterAdded(this.canvas.item(0))

        break;
      default:
        break;
    }
  }

  public discardActiveObj(): void {
    this.props.diametr = 300;
    this.canvas.discardActiveObject().renderAll()
  }

  public reRender(): void {

    this.canvas.getObjects().filter((o) => {
      if (o.get('type') === 'i-text') {
        return this.canvas.setActiveObject(o);
      }
    });

    if (this.intCountText !== 0 && this.canvasCount !== 0) {

      this.canvas.remove(this.canvas.getActiveObject());
      this.canvas.add(this.props.textStraight);
      this.selectItemAfterAdded(this.props.textStraight);
      // this.canvas.setActiveObject(this.props.textStraight);
      this.canvas.renderAll();
    }

  }

  public reRender1(): void {

    this.canvas.getObjects().filter((o) => {
      if (o.get('type') === 'i-text') {
        return this.canvas.setActiveObject(o);
      }
    });

    // if (this.canvasCount !== 0) {

    //   // this.selectItemAfterAdded(this.props.textStraight);
    //   this.canvas.remove(this.canvas.getActiveObject());
    //   this.canvas.add(this.props.textStraight);
    //   this.canvas.renderAll();
    // }

  }

  public addText(): void {

    // console.log(this.props.textCurved);
    this.objectType = true;


    // $(document).on('click', '.deleteBtn', (event) => {

    //   this.removeSelected();
    // });


    if (this.props.diametr < 299) {

      console.log('<280');
      this.props.inputDisabled = 'inputDisabled';

      this.canvas.remove(this.canvas.getActiveObject())


      const path = new fabric.Path(`'M 90 425 A ${this.props.diametr} ${this.props.diametr} 0 0 1 271 420 '`, {
        strokeWidth: 1,
        absolutePositioned: true,
        fill: false,
      })

      // const path = new fabric.Path(`'M 90 425 A ${this.props.diametr} ${this.props.diametr} 0 0 1 271 420 '`, {
      //   strokeWidth: 1,
      //   absolutePositioned: true,
      //   fill: false,
      // })

      // const pathText = this.props.path


      var pathInfo = fabric.util.getPathSegmentsInfo(path.path);
      path.segmentsInfo = pathInfo;
      let textPathLength = pathInfo[pathInfo.length - 1].length;
      let k = this.textString.length;
      let fontSize = 1.9 * textPathLength / this.textString.length;
      this.props.fontSize = fontSize;
      const textWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
      const textHeight = textWidth * this.c;


      if (this.textString) {
        // this.canvasCount += 1;
        const text = new fabric.IText(this.textString, {
          fontFamily: this.props.fontFamily || 'helvetica',
          fontSize: fontSize,
          path: path,
          // top: path.top,
          // left: path.left,
          // originX: 'center',
          // originY: 'center',
          // left: 170,
          // top: 115,
          // fontSize: 30,
          // color: "rgba(34, 34, 1, 0.3)",
          // angle: 0,
          fill: this.props.fill || '#000000',
          // scaleX: 0.8,
          // scaleY: 0.8,
          // fontSize: 80,
          hasRotatingPoint: true,
          // strokeWidth: 30,
          // strokeMiterLimit: 15,
          // width: 50,
          cornerSize: this.canvas.width / 40,
          padding: this.textPadding,
          centeredRotation: true,
          centerTransform: true,
          centeredScaling: true
          // charSpacing: 50,
          // pathStartOffset: 80,
          // centerTransform: true,
          // textAlign: 'center',
          // pathSide: 'right',
          // strokeDashOffset: 30, 
          // originX: 'center',
          // originY: 'center',
        },
          this.path = path,

        );




        $('#shadowText').on('click', () => {
          if (!this.siteLayout.shadowText) {
            text.shadow = null;

          } else if (this.siteLayout.shadowText) {

            // text.setShadow(this.shadowTEXT) old version;

            // text.set('shadow', new fabric.Shadow(this.shadowTEXT));
            text.shadow = new fabric.Shadow(this.shadowTEXT);
            // text.set('shadow', new fabric.Shadow(this.shadowTEXT));
            // console.log('text');

          }

          this.canvas.renderAll();

        });

        let scale = 2;

        if (this.dataService.horizontalVertical === true) {

          if (window.innerWidth < 600) {
            text.scaleToHeight(textHeight / 0.5);
            text.scaleToWidth(textWidth / 0.5);
          } else {
            text.scaleToHeight(textHeight / 1.2);
            text.scaleToWidth(textWidth / 1.2);
          }

        } else {

          if (window.innerWidth < 600) {
            text.scaleToHeight(textHeight / 0.4);
            text.scaleToWidth(textWidth / 0.4);
          } else {
            text.scaleToHeight(textHeight / 1.1);
            text.scaleToWidth(textWidth / 1.1);
          }
          // scale = this.dataService.scaleKey;
        }

        //   text.scaleToHeight(textHeight / this.d / 1.5);
        // text.scaleToWidth(textWidth / this.d / 1.5);
        // console.log(this.a, this.b, this.d);

        this.extend(text, this.randomId());

        // text.charSpacing = pathLength;
        this.canvas.add(text);
        this.canvas.centerObjectH(text);
        text.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a + 18;
        this.selectItemAfterAdded(text);
        this.canvas.renderAll();


        // this.canvas.add(path);
        // console.log(this.canvas.toSVG());

        // console.log(this.canvas.toSVG().toString().replace("<defs>", '').replace("</defs>", str));
        // text.left = this.props.curvedTextLeft;

        // this.textString = '';
      }

    } else {

      this.props.inputDisabled = 'inputDisabled';
      this.canvas.remove(this.canvas.getActiveObject())

      if (this.props.diametr === 300) {
        this.intCountText += 1;
        this.canvasCount += 1;
        // console.log(this.canvasCount, 'this.props.diametr === 300');
      }


      const path = new fabric.Path(`'M 69 435 A ${this.props.diametr} ${this.props.diametr} 0 0 1 271 420 '`, {
        strokeWidth: 1,
        absolutePositioned: true,
        fill: false,
      })

      // const pathText = this.props.path


      var pathInfo = fabric.util.getPathSegmentsInfo(path.path);
      path.segmentsInfo = pathInfo;
      let textPathLength = pathInfo[pathInfo.length - 1].length;
      // let k = this.textString.length;
      const textWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
      const textHeight = textWidth * this.c;

      let fontSize = 1.9 * this.props.diametr / this.textString.length;
      this.props.fontSize = fontSize;

      if (this.textString) {


        // this.canvasCount += 1;
        const text = new fabric.IText(this.textString, {


          fontFamily: 'helvetica',
          fontSize: fontSize,
          // path: path,
          // top: path.top,
          // left: path.left,
          // originX: 'center',
          // originY: 'center',
          // left: 170,
          // top: 115,
          // fontSize: 30,
          // color: "rgba(34, 34, 1, 0.3)",
          // angle: 0,
          fill: '#000000',
          // scaleX: 0.5,
          // scaleY: 0.5,
          // fontSize: 80,
          hasRotatingPoint: true,
          // strokeWidth: 10,
          // strokeMiterLimit: 15,
          // width: 50,
          cornerSize: this.canvas.width / 40,
          padding: this.textPadding,
          centeredRotation: true,
          centerTransform: true,
          centeredScaling: true,
          // charSpacing: 50,
          // pathStartOffset: 80,
          // centerTransform: true,
          // textAlign: 'center',
          // pathSide: 'right',
          // strokeDashOffset: 30, 
          // originX: 'center',
          // originY: 'center',
        },
          // this.path = path,
        );

        this.props.textStraight = text;

        // if (text.height > 1300) {

        //   this.dataService.formatVal = this.dataService.formatValue = 'A3';

        // } else if (text.height > 500 && text.height < 1300) {

        //   this.dataService.formatVal = this.dataService.formatValue = 'A4';

        // }
        let scale = 1;

        if (this.dataService.horizontalVertical === true) {

          // this.dataService.horizontalVertical = false;
          // this.dataService.horVert = false;
          // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
          // this.dataService.formatWithHeight = 1.414;
          // this.dataService.formatTopKey = 0.03;
          // this.dataService.scaleKey = 1;
          // this.dataService.formatSizeSwich();
          scale = 2;

          if (window.innerWidth < 600) {
            text.scaleToHeight(textHeight / 0.5);
            text.scaleToWidth(textWidth / 0.5);
          } else {
            text.scaleToHeight(textHeight / 1.2);
            text.scaleToWidth(textWidth / 1.2);
          }

        } else {
          // this.dataService.horizontalVertical = false;
          // this.dataService.scaleKey = 1;
          // this.dataService.horVert = true;
          // this.dataService.formatWithHeight = 0.707;
          // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
          // this.dataService.formatTopKey = -0.03;
          // this.dataService.formatSizeSwich();
          scale = 2;
          if (window.innerWidth < 600) {
            text.scaleToHeight(textHeight / 0.4);
            text.scaleToWidth(textWidth / 0.4);
          } else {
            text.scaleToHeight(textHeight / 1.1);
            text.scaleToWidth(textWidth / 1.1);
          }
          // scale = this.dataService.scaleKey;
        }

        $('#shadowText').on('click', () => {
          if (!this.siteLayout.shadowText) {
            text.shadow = null;

          } else if (this.siteLayout.shadowText) {

            // text.setShadow(this.shadowTEXT) old version;

            // text.set('shadow', new fabric.Shadow(this.shadowTEXT));
            text.shadow = new fabric.Shadow(this.shadowTEXT);
            // text.set('shadow', new fabric.Shadow(this.shadowTEXT));
            // console.log('text');

          }

          this.canvas.renderAll();

        }),


          // console.log(this.a, this.b, this.d);


          this.extend(text, this.randomId());

        // text.charSpacing = pathLength;
        this.canvas.add(text);
        this.canvas.centerObjectH(text);
        text.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a + 18;
        this.selectItemAfterAdded(text);
        this.canvas.renderAll();
        // this.canvas.add(path);

        // console.log(this.canvas.toSVG().toString().replace("<defs>", '').replace("</defs>", str));

        // this.canvas.centerObjectH(text);
        // text.top = this.canvas.height / 3;
        // this.textString = '';
        // console.log(this.canvasCount);
      }
    }

  }

  // Block "Add images"

  public getImgPolaroid(event: any): void {

    // $(document).on('click', '.deleteBtn', (event) => {

    //   this.removeSelected();

    // });

    this.canvas.includeDefaultValues;
    this.objectTypeImage = 'image'

    this.canvasCount += 1;
    const el = event;
    let scale = 1;


    fabric.Image.fromURL(el, (image) => {
      this.image = image;

      if (image.height > 1300) {

        this.dataService.formatVal = this.dataService.formatValue = 'A3';
        if (image.height / image.width > 1.1) {
          console.log('mage.height / image.width > 1.1');
          this.dataService.horizontalVertical = true;
          this.dataService.horVert = false;
          // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
          this.dataService.formatWithHeight = 1.414;
          this.dataService.formatTopKey = -0.00;
          // this.dataService.scaleKey = 1;
          //mobile
          this.dataService.formatSizeSwich();
          if (window.innerWidth < 600) {
            scale = 0.4;
            console.log(this.scaleKey = this.d, 'A3');

          } else {
            scale = 1.05;
          }
        } else {
          console.log('mage.height / image.width > 1.1 else');
          this.dataService.horizontalVertical = false;
          // this.dataService.scaleKey = 1;
          this.dataService.horVert = true;
          this.dataService.formatWithHeight = 0.707;
          // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
          this.dataService.formatTopKey = -0.00;
          this.dataService.formatSizeSwich();
          //mobile
          if (window.innerWidth < 600) {
            scale = 0.36;
          } else {
            scale = 1;
          }
          // scale = this.dataService.scaleKey;
        }


      } else if (image.height > 100 && image.height < 1300) {

        this.dataService.formatVal = this.dataService.formatValue = 'A4';

        if (image.height / image.width > 1.1) {

          this.dataService.horizontalVertical = true;
          this.dataService.horVert = false;
          // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
          this.dataService.formatWithHeight = 1.414;
          this.dataService.formatTopKey = 0.08;
          // this.dataService.scaleKey = 1;
          //mobile
          this.dataService.formatSizeSwich();
          if (window.innerWidth < 600) {
            scale = 0.36;
          } else {
            scale = 1.05;
          }
        } else {
          this.dataService.horizontalVertical = false;
          // this.dataService.scaleKey = 1;
          this.dataService.horVert = true;
          this.dataService.formatWithHeight = 0.707;
          // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
          this.dataService.formatTopKey = -0.00;
          this.dataService.formatSizeSwich();
          //mobile
          if (window.innerWidth < 600) {
            scale = 0.335;
          } else {
            scale = 1;
          }

          // scale = this.dataService.scaleKey;
        }


      }

      this.dataService.calcEndPrise();



      // function sizing() {
      //   if (image.height / image.width > 1.1) {

      //     this.dataService.horizontalVertical = true;
      //     this.dataService.horVert = false;
      //     // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
      //     this.dataService.formatWithHeight = 1.414;
      //     this.dataService.formatTopKey = 0.03;
      //     // this.dataService.scaleKey = 1;
      //     this.dataService.formatSizeSwich();
      //     scale = 1.1;
      //   } else {
      //     this.dataService.horizontalVertical = false;
      //     // this.dataService.scaleKey = 1;
      //     this.dataService.horVert = true;
      //     this.dataService.formatWithHeight = 0.707;
      //     // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
      //     // this.dataService.formatTopKey = -0.03;
      //     this.dataService.formatSizeSwich();
      //     scale = 1;

      //     // scale = this.dataService.scaleKey;
      //   }

      // }
      const activeObject = this.canvas.getActiveObject();

      // const image = fabric.util.groupSVGElements(objects, options);
      const imageWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
      const imageHeight = imageWidth * this.c;

      console.log(imageWidth, 'imageWidth');


      image.set({

        // multiplier: 0.5,
        // originX: 'center',
        // originY: 'center',
        // shadow: this.shadow,
        // strokeWidth: 3,
        // stroke: '#000',
        // left: 130,
        // top: 50,
        quality: 1,
        angle: 0,
        padding: 0,
        centeredScaling: true,
        cornerSize: this.canvas.width / 40,
        hasRotatingPoint: true,
        // top: this.canvas.height / 3.7,
        // originX: 'left',
        // width: 100,
        // height: 100 
      });
      // value.shadow.affectStroke = false;
      // image.panToActiveObject()

      image.scaleToWidth(imageWidth / scale);
      image.scaleToHeight(imageHeight / scale);
      this.extend(image, this.randomId());


      image.filters.push(new fabric.Image.filters.ColorMatrix({
        duration: 200,

        matrix: [1, 0, 0, 0, 0,
          0, 1, 0, 0, 0,
          0, 0, 1, 0, 0,
          0, 0, 1, 1, 0]
      }));

      image.applyFilters();
      this.canvas.add(image);
      // this.canvas.centerObject(image);
      this.canvas.centerObjectH(image);
      image.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a;
      // Без пересчёта координат рамка выделения и кнопка удаления остаются на старом месте
      image.setCoords();

      this.canvas.renderAll();

      // $('#hue-value').on('change', () => {
      //   // console.log(this.siteLayout.removeColorValue);
      //   image.filters = [];
      //   if (this.filterName == 'blackWhite') {
      //     image.filters.push(new fabric.Image.filters.BlackWhite());
      //   } else if (this.filterName == 'vintage') {
      //     image.filters.push(new fabric.Image.filters.Vintage());
      //   } else if (this.filterName == 'sepia') {
      //     image.filters.push(new fabric.Image.filters.Sepia());
      //   } else if (this.filterName == 'invert') {
      //     image.filters.push(new fabric.Image.filters.Invert());
      //   } else if (this.filterName == 'origin') {
      //     image.filters = [];
      //   }
      //   image.filters.push(new fabric.Image.filters.RemoveColor({
      //     distance: this.props.distance,
      //     // color: "red",
      //     // threshold: 0.2,
      //   }
      //   ));
      //   image.applyFilters();
      //   this.canvas.renderAll();
      // });

      let customFilter = [1, 0, 0, 0, 0,
        0, 1, 0, 0, 0,
        0, 0, 1, 0, 0,
        0, 0, 1, 1, 0]

      $('#hue-value').on('mousemove', () => {


        // image.filters.push(new fabric.Image.filters.BlackWhite());
        image.filters = [];
        image.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: customFilter
        }));
        image.filters.push(new fabric.Image.filters.RemoveColor({
          distance: this.props.distance,
          // color: "red",
          // threshold: 0.2,
        }
        ));
        image.applyFilters();
        this.canvas.renderAll();
      });


      $('#saturation').on('mousemove', () => {
        image.filters = [];

        image.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: customFilter
        }));
        image.filters.push(new fabric.Image.filters.Saturation({
          saturation: this.siteLayout.saturation
        }
        ));

        image.applyFilters();
        this.canvas.renderAll();
      });

      $('#blur').on('mousemove', () => {
        image.filters = [];

        image.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: customFilter
        }));
        image.filters.push(new fabric.Image.filters.Blur({
          blur: this.siteLayout.blur
        }
        ));
        image.applyFilters();
        this.canvas.renderAll();
      });

      $('#contrast1').on('mousemove', () => {

        image.filters = [];
        image.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: customFilter
        }));
        image.filters.push(new fabric.Image.filters.Contrast({
          contrast: this.siteLayout.contrast
        }
        ));
        image.applyFilters();
        this.canvas.renderAll();
      });

      $('#noise').on('mousemove', () => {

        image.filters = [];
        image.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: customFilter
        }));
        image.filters.push(new fabric.Image.filters.Noise({
          noise: this.siteLayout.noise
        }
        ));
        image.applyFilters();
        this.canvas.renderAll();
      })

      // console.log(image);


      $('#shadowSVG').on('change', () => {
        const obj = this.canvas.getActiveObject()
        if (this.siteLayout.shadowSVG === false) {
          image.shadow = null;

        } else if (this.siteLayout.shadowSVG) {
          image.shadow = new fabric.Shadow(this.shadow);

          // image.setShadow(this.shadow);
          // console.log(image);

          // image.shadow = new fabric.Shadow(this.shadow);

          // image.set('shadow', new fabric.Shadow(this.shadow));

        }

        this.canvas.renderAll();

      }),

        $('#grayscale').on('click', () => {
          this.filterName = 'blackWhite';
          this.props.distance = 0;
          this.siteLayout.saturation = 0;
          this.siteLayout.blur = 0;
          this.siteLayout.noise = 0;
          this.siteLayout.contrast = 0;

          image.filters = [];
          customFilter = [0.3, 0.6, 0.1, 0, 0,
            0.3, 0.6, 0.1, 0, 0,
            0.3, 0.6, 0.1, 0, 0,
            0, 0, 0, 1, 0,]
          image.filters.push(new fabric.Image.filters.BlackWhite());
          image.applyFilters();
          this.canvas.renderAll();
        }),

        $('#vintage').on('click', () => {
          this.filterName = 'vintage'
          this.props.distance = 0;
          this.siteLayout.saturation = 0;
          this.siteLayout.blur = 0;
          this.siteLayout.noise = 0;
          this.siteLayout.contrast = 0;

          image.filters = [];
          customFilter = [0.6279345635605994, 0.3202183420819367, -0.03965408211312453, 0, 0,
            0.02578397704808868, 0.6441188644374771, 0.03259127616149294, 0, 0,
            0.0466055556782719, -0.0851232987247891, 0.5241648018700465, 0, 0,
            0, 0, 0, 1, 0,]
          image.filters.push(new fabric.Image.filters.Vintage());
          image.applyFilters();
          this.canvas.renderAll();
        }),

        $('#sepia').on('click', () => {
          this.filterName = 'sepia';
          this.props.distance = 0;
          this.siteLayout.saturation = 0;
          this.siteLayout.blur = 0;
          this.siteLayout.noise = 0;
          this.siteLayout.contrast = 0;

          image.filters = [];
          customFilter = [0.393, 0.7689999, 0.18899999, 0, 0,
            0.349, 0.6859999, 0.16799999, 0, 0,
            0.272, 0.5339999, 0.13099999, 0, 0,
            0, 0, 0, 1, 0,]
          image.filters.push(new fabric.Image.filters.Sepia());
          image.applyFilters();
          // console.log(image);
          //.filters[0].matrix[0]
          this.canvas.renderAll();
        }),

        $('#invert').on('click', () => {
          this.filterName = 'invert';
          this.props.distance = 0;
          this.siteLayout.saturation = 0;
          this.siteLayout.blur = 0;
          this.siteLayout.noise = 0;
          this.siteLayout.contrast = 0;

          image.filters = [];
          customFilter = [-1, 0, 0, 1, 0,
            0, -1, 0, 1, 0,
            0, 0, -1, 1, 0,
            0, 0, 0, 1, 0,];
          image.filters.push(new fabric.Image.filters.Invert());
          image.applyFilters();
          // console.log(image);
          //.filters[0].matrix[0]
          this.canvas.renderAll();
        }),

        $('#origin').on('click', () => {
          this.filterName = 'origin'
          this.props.distance = 0;
          this.siteLayout.saturation = 0;
          this.siteLayout.blur = 0;
          this.siteLayout.noise = 0;
          this.siteLayout.contrast = 0;

          image.filters = [];
          image.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: [1, 0, 0, 0, 0,
              0, 1, 0, 0, 0,
              0, 0, 1, 0, 0,
              0, 0, 1, 1, 0]
          }));
          // if (this.id == "svg") {
          //   console.log("svg");
          //   image.filters = [];

          //   image.filters.push(new fabric.Image.filters.ColorMatrix({
          //     matrix: [1, 0, 0, 0, 0,
          //       0, 1, 0, 0, 0,
          //       0, 0, 1, 0, 0,
          //       0, 0, 1, 1, 0]
          //   }));
          //   image.applyFilters();
          //   this.canvas.renderAll();
          // }
          // else if (this.id == "svgPhoto") {
          //   console.log("svgPhoto");
          //   image.filters = [];

          //   image.filters.push(new fabric.Image.filters.ColorMatrix({
          //     matrix: [1, 0, 0, 0, 0,
          //       0, 1, 0, 0, 0,
          //       0, 0, 1, 0, 0,
          //       0, 0, 1, 1, 0]
          //   }));
          //   image.applyFilters();
          //   this.canvas.renderAll();
          // }


          image.applyFilters();
          this.canvas.renderAll();
        }),


        this.selectItemAfterAdded(image);
      // this.addDeleteBtn(image.oCoords.mb.x, image.oCoords.mb.y);


    });

    // event.target.left = 100;
    // event.target.top = 100;

    // event.target.setCoords({'left' : 50});
    // console.log(this.canvas.getActiveObject());
    // event.target.saveState();

    // this.canvas.renderAll();

    // event.target.setCoords()
  }

  // Block "Upload Image"

  public addImageOnCanvas(url): void {

    // $(document).on('click', '.deleteBtn', (event) => {

    //   this.removeSelected();

    // });


    if (url) {
      this.canvasCount += 1;
      // console.log(url);
      let scale = 1.1;

      // console.log(this.canvasCount);
      fabric.Image.fromURL(url, (image1) => {


        if (this.canvasCount === 1) {
          if (image1.height > 1300) {

            this.dataService.formatVal = this.dataService.formatValue = 'A3';
            if (image1.height / image1.width > 1.1) {
              console.log('mage.height / image.width > 1.1');
              this.dataService.horizontalVertical = true;
              this.dataService.horVert = false;
              // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
              this.dataService.formatWithHeight = 1.414;
              this.dataService.formatTopKey = -0.03;
              // this.dataService.scaleKey = 1;
              this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.4;
                console.log(this.scaleKey = this.d, 'A3');
              } else {
                scale = 1.05;
              }
            } else {
              console.log('mage.height / image.width > 1.1 else');
              this.dataService.horizontalVertical = false;
              // this.dataService.scaleKey = 1;
              this.dataService.horVert = true;
              this.dataService.formatWithHeight = 0.707;
              // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
              this.dataService.formatTopKey = -0.00;
              this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.36;
              } else {
                scale = 1;
              }

              // scale = this.dataService.scaleKey;
            }


          } else if (image1.height > 100 && image1.height < 1300) {

            this.dataService.formatVal = this.dataService.formatValue = 'A4';

            if (image1.height / image1.width > 1.1) {

              this.dataService.horizontalVertical = true;
              this.dataService.horVert = false;
              // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
              this.dataService.formatWithHeight = 1.414;
              this.dataService.formatTopKey = 0.03;
              // this.dataService.scaleKey = 1;
              this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.36;
              } else {
                scale = 1.05;
              }
            } else {
              this.dataService.horizontalVertical = false;
              // this.dataService.scaleKey = 1;
              this.dataService.horVert = true;
              this.dataService.formatWithHeight = 0.707;
              // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
              this.dataService.formatTopKey = -0.00;
              this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.335;
              } else {
                scale = 1;
              }

              // scale = this.dataService.scaleKey;
            }


          }
        } else {

          if (image1.height > 1300) {

            // this.dataService.formatVal = this.dataService.formatValue = 'A3';
            if (image1.height / image1.width > 1.1) {
              // this.dataService.horizontalVertical = true;
              // this.dataService.horVert = false;
              // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
              // this.dataService.formatWithHeight = 1.414;
              // this.dataService.formatTopKey = -0.03;
              // this.dataService.scaleKey = 1;
              // this.dataService.formatSizeSwich();
              scale = 1.3;
            } else {
              this.dataService.horizontalVertical = false;
              // this.dataService.scaleKey = 1;
              // this.dataService.horVert = true;
              // this.dataService.formatWithHeight = 0.707;
              // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
              // this.dataService.formatTopKey = -0.03;
              // this.dataService.formatSizeSwich();
              scale = 2.3;

              // scale = this.dataService.scaleKey;
            }


          } else if (image1.height > 100 && image1.height < 1300) {

            // this.dataService.formatVal = this.dataService.formatValue = 'A4';

            if (image1.height / image1.width > 1.1) {

              // this.dataService.horizontalVertical = true;
              // this.dataService.horVert = false;
              // this.dataService.sizePrintKey = 686 / ((686 - 210) / 2);
              // this.dataService.formatWithHeight = 1.414;
              // this.dataService.formatTopKey = 0.03;
              // this.dataService.scaleKey = 1;
              // this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.36;
              } else {
                scale = 1.05;
              }
            } else {
              // this.dataService.horizontalVertical = false;
              // this.dataService.scaleKey = 1;
              // this.dataService.horVert = true;
              // this.dataService.formatWithHeight = 0.707;
              // this.dataService.sizePrintKey = 686 / ((686 - 297) / 2);
              // this.dataService.formatTopKey = -0.06;
              // this.dataService.formatSizeSwich();
              //mobile
              if (window.innerWidth < 600) {
                scale = 0.335;
              } else {
                scale = 1;
              }

              // scale = this.dataService.scaleKey;
            }
          }
        }


        this.dataService.calcEndPrise();

        const imageWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
        const imageHeight = imageWidth * this.c;

        image1.set({
          // originX: 'center',
          // originY: 'center',
          // left: 110,
          // top: 50,
          quality: 1,
          angle: 0,
          padding: 0,
          centeredScaling: true,
          cornerSize: this.canvas.width / 40,
          hasRotatingPoint: true
        });
        image1.scaleToWidth(imageWidth / scale);
        image1.scaleToHeight(imageHeight / scale);
        this.extend(image1, this.randomId());

        image1.filters.push(new fabric.Image.filters.ColorMatrix({
          matrix: [1, 0, 0, 0, 0,
            0, 1, 0, 0, 0,
            0, 0, 1, 0, 0,
            0, 0, 0, 1, 0]
        }));


        this.canvas.add(image1);
        this.canvas.centerObjectH(image1);
        image1.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a;
        // Без пересчёта координат рамка выделения и кнопка удаления остаются на старом месте
        image1.setCoords();
        image1.applyFilters();
        this.canvas.renderAll();

        // $('#hue-value').on('change', () => {
        //   // console.log(this.siteLayout.removeColorValue);
        //   image1.filters = [];
        //   if (this.filterName == 'blackWhite') {
        //     image1.filters.push(new fabric.Image.filters.BlackWhite());
        //   } else if (this.filterName == 'vintage') {
        //     image1.filters.push(new fabric.Image.filters.Vintage());
        //   } else if (this.filterName == 'sepia') {
        //     image1.filters.push(new fabric.Image.filters.Sepia());
        //   } else if (this.filterName == 'invert') {
        //     image1.filters.push(new fabric.Image.filters.Invert());
        //   } else if (this.filterName == 'origin') {
        //     image1.filters.push(new fabric.Image.filters.ColorMatrix({
        //       matrix: [1, 0, 0, 0, 0,
        //         0, 1, 0, 0, 0,
        //         0, 0, 1, 0, 0,
        //         0, 0, 0, 1, 0]
        //     }));
        //   }
        //   image1.filters.push(new fabric.Image.filters.RemoveColor({
        //     distance: this.props.distance
        //   }
        //   ));
        //   image1.applyFilters();
        //   this.canvas.renderAll();
        // });


        let customFilter = [1, 0, 0, 0, 0,
          0, 1, 0, 0, 0,
          0, 0, 1, 0, 0,
          0, 0, 1, 1, 0]

        $('#hue-value').on('change', () => {

          // image.filters.push(new fabric.Image.filters.BlackWhite());
          image1.filters = [];
          image1.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: customFilter
          }));
          image1.filters.push(new fabric.Image.filters.RemoveColor({
            distance: this.props.distance,
            //     // color: "red",
            //     // threshold: 0.2,
          }
          ));
          image1.applyFilters();
          this.canvas.renderAll();
        });

        $('#saturation').on('change', () => {
          image1.filters = [];

          image1.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: customFilter
          }));
          image1.filters.push(new fabric.Image.filters.Saturation({
            saturation: this.siteLayout.saturation
          }
          ));
          image1.applyFilters();
          this.canvas.renderAll();
        });

        $('#blur').on('change', () => {
          image1.filters = [];

          image1.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: customFilter
          }));
          image1.filters.push(new fabric.Image.filters.Blur({
            blur: this.siteLayout.blur
          }
          ));
          image1.applyFilters();
          this.canvas.renderAll();
        });

        $('#contrast1').on('change', () => {

          image1.filters = [];
          image1.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: customFilter
          }));
          image1.filters.push(new fabric.Image.filters.Contrast({
            contrast: this.siteLayout.contrast
          }
          ));
          image1.applyFilters();
          this.canvas.renderAll();
        });

        $('#noise').on('change', () => {

          image1.filters = [];
          image1.filters.push(new fabric.Image.filters.ColorMatrix({
            matrix: customFilter
          }));
          image1.filters.push(new fabric.Image.filters.Noise({
            noise: this.siteLayout.noise
          }
          ));
          image1.applyFilters();
          this.canvas.renderAll();
        })

        $('#shadow').on('change', () => {
          const obj = this.canvas.getActiveObject()
          if (this.siteLayout.shadow === false) {
            image1.shadow = null;

          } else if (this.siteLayout.shadow) {

            image1.setShadow(this.shadowPNJ);
            // console.log('mmmm');

          }
          // this.canvas.toDataURL({
          //   format: 'png',
          //   quality: 1
          // });
          this.canvas.renderAll();

        }),


          $('#grayscale').on('click', () => {
            this.filterName = 'blackWhite';
            this.siteLayout.removeColorValue = 0;
            this.siteLayout.saturation = 0;
            this.siteLayout.blur = 0;
            this.siteLayout.noise = 0;
            this.siteLayout.contrast = 0;

            image1.filters = [];
            customFilter = [0.3, 0.6, 0.1, 0, 0,
              0.3, 0.6, 0.1, 0, 0,
              0.3, 0.6, 0.1, 0, 0,
              0, 0, 0, 1, 0,]
            image1.filters.push(new fabric.Image.filters.BlackWhite());
            image1.applyFilters();
            this.canvas.renderAll();
          }),

          $('#vintage').on('click', () => {
            this.filterName = 'vintage'
            this.siteLayout.removeColorValue = 0;
            this.siteLayout.saturation = 0;
            this.siteLayout.blur = 0;
            this.siteLayout.noise = 0;
            this.siteLayout.contrast = 0;
            customFilter = [0.6279345635605994, 0.3202183420819367, -0.03965408211312453, 0, 0,
              0.02578397704808868, 0.6441188644374771, 0.03259127616149294, 0, 0,
              0.0466055556782719, -0.0851232987247891, 0.5241648018700465, 0, 0,
              0, 0, 0, 1, 0,]
            image1.filters = [];

            image1.filters.push(new fabric.Image.filters.Vintage());
            image1.applyFilters();
            this.canvas.renderAll();
          }),

          $('#sepia').on('click', () => {
            this.filterName = 'sepia';
            this.siteLayout.removeColorValue = 0;
            this.siteLayout.saturation = 0;
            this.siteLayout.blur = 0;
            this.siteLayout.noise = 0;
            this.siteLayout.contrast = 0;

            image1.filters = [];
            customFilter = [0.393, 0.7689999, 0.18899999, 0, 0,
              0.349, 0.6859999, 0.16799999, 0, 0,
              0.272, 0.5339999, 0.13099999, 0, 0,
              0, 0, 0, 1, 0,]
            image1.filters.push(new fabric.Image.filters.Sepia());
            image1.applyFilters();
            // console.log(image1);
            //.filters[0].matrix[0]
            this.canvas.renderAll();
          }),

          $('#invert').on('click', () => {
            this.filterName = 'invert';
            this.siteLayout.removeColorValue = 0;
            this.siteLayout.saturation = 0;
            this.siteLayout.blur = 0;
            this.siteLayout.noise = 0;
            this.siteLayout.contrast = 0;

            image1.filters = [];
            customFilter = [-1, 0, 0, 1, 0,
              0, -1, 0, 1, 0,
              0, 0, -1, 1, 0,
              0, 0, 0, 1, 0,];
            image1.filters.push(new fabric.Image.filters.Invert());
            image1.applyFilters();
            // console.log(image1);
            //.filters[0].matrix[0]
            this.canvas.renderAll();
          }),

          $('#origin').on('click', () => {
            this.filterName = 'origin'
            this.siteLayout.removeColorValue = 0;
            this.siteLayout.saturation = 0;
            this.siteLayout.blur = 0;
            this.siteLayout.noise = 0;
            this.siteLayout.contrast = 0;

            image1.filters = [];

            image1.filters.push(new fabric.Image.filters.ColorMatrix({
              matrix: [1, 0, 0, 0, 0,
                0, 1, 0, 0, 0,
                0, 0, 1, 0, 0,
                0, 0, 1, 1, 0]
            }));
            image1.applyFilters();
            this.canvas.renderAll();
          }),

          this.selectItemAfterAdded(image1);

      });
    }
  }

  // Block "Add figure"

  public addFigure(figure): void {



    this.canvasCount += 1;

    // $(document).on('click', ".deleteBtn", (event) => {

    //   this.removeSelected();

    // });


    let add: any;
    switch (figure) {
      case 'rectangle':
        add = new fabric.Rect({
          cornerSize: 11,
          padding: 0,
          width: 200,
          height: 100,
          left: 20,
          top: 50,
          angle: 0,
          fill: '#3f51b5'
        });
        break;
      case 'square':
        add = new fabric.Rect({
          cornerSize: 11,
          padding: 0,
          width: 100, height: 100, left: 20, top: 20, angle: 0,
          fill: '#4caf50'
        });
        break;
      case 'triangle':
        add = new fabric.Triangle({
          cornerSize: 11,
          padding: 0,
          width: 100, height: 100, left: 20, top: 20, fill: '#2196f3'

        });


        break;
      case 'circle':
        add = new fabric.Circle({
          cornerSize: 11,
          padding: 0,
          radius: 50, left: 20, top: 20, fill: '#ff5722'
        });
        break;
    }
    $('#shadow').on('click', () => {
      // console.log('figure');

      const obj = this.canvas.getActiveObject()
      if (!this.siteLayout.shadow) {
        add.shadow = null;

      } else if (this.siteLayout.shadow) {

        add.setShadow(this.shadowFigur);


      }
      // this.canvas.toDataURL({
      //   format: 'png',
      //   quality: 1
      // });
      this.canvas.renderAll();

    }),
      this.extend(add, this.randomId());
    this.canvas.add(add);
    this.canvas.centerObjectH(add);
    add.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a;
    this.selectItemAfterAdded(add);
  }

  /*Canvas*/

  public readUrl(event): void {
    if (event.target.files && event.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (readerEvent) => {
        this.url = readerEvent.target.result;
      };
      reader.readAsDataURL(event.target.files[0]);
    }
  }

  public removeWhite(url): void {
    this.url = '';
  }

  public moveWithFormat(scaleKey, scaleBlock): void {
    console.log(this.a, this.b, this.c, 'scale', scaleBlock, this.d, scaleKey);
    this.scaleKey = 0;

    this.scaleKey = this.d;

    if (this.canvasCount !== 0) {



      this.canvas.discardActiveObject().renderAll();
      var sel = new fabric.Group(this.canvas.getObjects(), {
        canvas: this.canvas,
        // uniScaleTransform: true,

        // uniformScaling : false

      })
      this.canvas.remove(...this.canvas.getObjects());

      // sel.setControlsVisibility({
      //   ml: false, //top left
      //   mr: false, //top right
      //   mb: false, //bottom left
      //   mt: false //bottom right
      // });
      sel.lockScalingFlip = true;
      // sel.uniformScaling = true;



      this.canvas.add(sel);
      const formatWidth = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
      const formatHeight = formatWidth * this.c;
      this.canvasCount = 1;
      this.intCountText = 0;

      if (scaleBlock) {
        if (this.dataService.horVert) {
          if (this.dataService.horizontalVertical) {

            if (this.objectType) {
              sel.scaleToWidth(formatWidth * scaleKey / 1.3);
              sel.scaleToWidth(formatHeight * scaleKey / 1.3);

            } else {
              sel.scaleToWidth(formatWidth * scaleKey / 1);
              sel.scaleToHeight(formatHeight * scaleKey / 1);

            }

          } else {

            if (this.objectType) {
              sel.scaleToWidth(formatWidth * scaleKey / 0.8);
              sel.scaleToWidth(formatHeight * scaleKey / 0.8);

            } else {
              sel.scaleToWidth(formatWidth * scaleKey / 1.1);
              sel.scaleToHeight(formatHeight * scaleKey / 1.1);

            }
          }
        } else {

          if (this.dataService.horizontalVertical) {
            if (this.objectType) {

              sel.scaleToWidth(formatWidth * scaleKey / 6);
              sel.scaleToWidth(formatHeight * scaleKey / 6);
            } else {
              sel.scaleToWidth(formatWidth * scaleKey / 4.8);
              sel.scaleToHeight(formatHeight * scaleKey / 4.8);

            }
          } else {
            if (this.objectType) {

              sel.scaleToWidth(formatWidth * scaleKey / 3.5);
              sel.scaleToWidth(formatHeight * scaleKey / 3.5);
            } else {
              sel.scaleToWidth(formatWidth * scaleKey / 4.8);
              sel.scaleToHeight(formatHeight * scaleKey / 4.8);

            }
          }



        }
        // sel.With = (window.innerWidth - this.dataService.widthKey * window.innerWidth) - 2 * ((window.innerWidth - this.dataService.widthKey * window.innerWidth) / this.b + (window.innerWidth - this.dataService.widthKey * window.innerWidth) / 40);
        // console.log('editor', this.d);

        // sel.Height = sel.width * this.c;
        // sel.setCoords();
        // sel.saveState();
        // this.canvas.renderAll();

      }



      sel.minScaleLimit = 0.02;

      // sel.lockScalingY = true;
      // this.canvas.centerObjectH(sel);
      // sel.top = this.canvas.height / 3.7;
      this.canvas.setActiveObject(sel);
      let matrix = sel.calcTransformMatrix();
      let imageCoordx = matrix[4];
      let imageCoordy = matrix[5];

      this.canvas.centerObjectH(sel);
      let top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a;
      sel.top = top;
      console.log('momos', scaleBlock);


      // this.canvas.centerObjectH(sel);
      sel.set({ cornerSize: this.canvas.width / 40 });
      // sel.minScaleLimit()

      // this.canvas.getActiveObject().left += 10;
      // this.canvas.getActiveObject().setCoords();
      // this.canvas.getActiveObject().saveState();
      // this.canvas.renderAll();

      $(".deleteBtn").remove();
      $(".distance").remove();
      $(".distanceY").remove();
      // console.log('added');


      // addDistancePoint(imageCoordy, imageCoordx);
      this.addArrow(imageCoordy, 2)

      $(".distanceY").remove();

      // addDistancePoint(imageCoordy, imageCoordx);
      this.addArrowUp(imageCoordx, 2);

      this.addDeleteBtn(sel.oCoords.mb.x, sel.oCoords.mb.y);

      sel.setCoords();
      sel.saveState();
      this.canvas.renderAll();
    }


  }

  public cleanSelect(): void {

    // this.canvas.discardActiveObject().renderAll();
    // var Group = new fabric.Group([...this.canvas.getObjects()]);
    // this.canvas.add(Group);
    // this.selectItemAfterAdded(this.canvas.item(0));
    // this.canvas.renderAll();

    this.canvas.discardActiveObject().renderAll();
    var sel = new fabric.Group(this.canvas.getObjects(), {
      canvas: this.canvas
    })
    this.canvas.remove(...this.canvas.getObjects());

    this.canvas.add(sel);

    this.canvas.centerObjectH(sel);
    sel.top = this.canvas.height / 3.7;
    this.canvas.setActiveObject(sel);

    this.canvas.renderAll();

    // this.canvas.on({
    //   'object:scaling': onChange
    // })

    // function onChange(obj) {
    //   var 
    //     group = obj.target,
    //     scaleX = obj.target.item().width / group.getWidth(),
    //     scaleY = obj.target.item().height / group.getHeight();
    //     obj.target.item().setScaleX(scaleX);
    //     obj.target.item().setScaleY(scaleY);

    // }

  }

  /*------------------------Зона печати (пунктирная рамка)------------------------*/

  /** Внутренние границы пунктирной зоны в координатах холста */
  private getPrintZone(): { left: number; top: number; right: number; bottom: number } | null {
    const zoneEl = document.getElementById('printZone');
    const canvasEl = this.canvas?.lowerCanvasEl as HTMLElement;
    if (!zoneEl || !canvasEl) { return null; }
    const z = zoneEl.getBoundingClientRect();
    const c = canvasEl.getBoundingClientRect();
    if (!z.width || !z.height || !c.width) { return null; }
    const k = this.canvas.getWidth() / c.width;
    const border = 2;
    return {
      left: (z.left - c.left + border) * k,
      top: (z.top - c.top + border) * k,
      right: (z.right - c.left - border) * k,
      bottom: (z.bottom - c.top - border) * k,
    };
  }

  /** Крайние точки рамки fabric.js: 4 угла и 4 середины сторон вместе с квадратиками */
  private controlBounds(obj): { minX: number; minY: number; maxX: number; maxY: number } {
    obj.setCoords();
    const half = (obj.cornerSize || 13) / 2 + 1;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const key of ['tl', 'tr', 'bl', 'br', 'ml', 'mr', 'mt', 'mb']) {
      const pt = obj.oCoords?.[key];
      if (!pt) { continue; }
      minX = Math.min(minX, pt.x); maxX = Math.max(maxX, pt.x);
      minY = Math.min(minY, pt.y); maxY = Math.max(maxY, pt.y);
    }
    return { minX: minX - half, minY: minY - half, maxX: maxX + half, maxY: maxY + half };
  }

  private isInZone(obj, zone): boolean {
    const b = this.controlBounds(obj);
    const eps = 0.5;
    return b.minX >= zone.left - eps && b.maxX <= zone.right + eps && b.minY >= zone.top - eps && b.maxY <= zone.bottom + eps;
  }

  private snapshotState(obj) {
    return { left: obj.left, top: obj.top, scaleX: obj.scaleX, scaleY: obj.scaleY, angle: obj.angle };
  }

  /** Сдвигает объект внутрь зоны, если он вылез за край (без изменения размера) */
  private shiftIntoZone(obj, zone): void {
    const b = this.controlBounds(obj);
    let dx = 0, dy = 0;
    if (b.maxX - b.minX > zone.right - zone.left) {
      dx = (zone.left + zone.right) / 2 - (b.minX + b.maxX) / 2;
    } else if (b.minX < zone.left) {
      dx = zone.left - b.minX;
    } else if (b.maxX > zone.right) {
      dx = zone.right - b.maxX;
    }
    if (b.maxY - b.minY > zone.bottom - zone.top) {
      dy = (zone.top + zone.bottom) / 2 - (b.minY + b.maxY) / 2;
    } else if (b.minY < zone.top) {
      dy = zone.top - b.minY;
    } else if (b.maxY > zone.bottom) {
      dy = zone.bottom - b.maxY;
    }
    if (dx || dy) {
      obj.set({ left: obj.left + dx, top: obj.top + dy });
      obj.setCoords();
    }
  }

  /**
   * Держит все 8 крайних точек рамки внутри пунктирной зоны.
   * move — объект упирается в край и скользит вдоль него;
   * transform (масштаб, поворот) — изменение останавливается ровно на границе.
   */
  private keepInZone(obj, mode: 'move' | 'transform'): void {
    const zone = this.getPrintZone();
    if (!zone || !obj) { return; }

    if (mode === 'transform' && !this.isInZone(obj, zone)) {
      const from = obj._lastInZone;
      if (from) {
        const to = this.snapshotState(obj);
        let dAngle = ((to.angle - from.angle) % 360 + 540) % 360 - 180;
        const at = (t: number) => ({
          left: from.left + (to.left - from.left) * t,
          top: from.top + (to.top - from.top) * t,
          scaleX: from.scaleX + (to.scaleX - from.scaleX) * t,
          scaleY: from.scaleY + (to.scaleY - from.scaleY) * t,
          angle: from.angle + dAngle * t,
        });
        // Ищем самое большое изменение, при котором рамка ещё помещается
        let lo = 0, hi = 1;
        for (let i = 0; i < 14; i++) {
          const mid = (lo + hi) / 2;
          obj.set(at(mid));
          if (this.isInZone(obj, zone)) { lo = mid; } else { hi = mid; }
        }
        obj.set(at(lo));
        obj.setCoords();
      } else {
        this.fitIntoZone(obj);
        return;
      }
    }

    if (mode === 'move') {
      this.shiftIntoZone(obj, zone);
    }

    if (this.isInZone(obj, zone)) {
      obj._lastInZone = this.snapshotState(obj);
    }
  }

  /** Уменьшает объект, если он больше зоны, и ставит его внутрь неё */
  public fitIntoZone(obj): void {
    const zone = this.getPrintZone();
    if (!zone || !obj) { return; }
    for (let i = 0; i < 3 && !this.isInZone(obj, zone); i++) {
      const b = this.controlBounds(obj);
      const half = (obj.cornerSize || 13) + 2;
      const k = Math.min(1,
        (zone.right - zone.left - half) / (b.maxX - b.minX - half),
        (zone.bottom - zone.top - half) / (b.maxY - b.minY - half));
      if (k < 1 && k > 0) {
        obj.set({ scaleX: obj.scaleX * k * 0.99, scaleY: obj.scaleY * k * 0.99 });
      }
      this.shiftIntoZone(obj, zone);
    }
    obj.setCoords();
    if (this.isInZone(obj, zone)) {
      obj._lastInZone = this.snapshotState(obj);
    }
    this.canvas.renderAll();
    if (this.canvas.getActiveObject() === obj) {
      this.canvas.fire('selection:updated', { target: obj, selected: [obj] });
    }
  }

  private selectItemAfterAdded(obj): void {
    // this.getOpacity();
    this.canvas.discardActiveObject().renderAll();
    this.canvas.setActiveObject(obj);
    // Зона может обновиться только после перерисовки Angular (смена формата), поэтому проверяем чуть позже
    setTimeout(() => this.fitIntoZone(obj));
  }

  public setCanvasFill(): void {
    // if (!this.props.canvasImage) {
    this.canvas.backgroundColor = this.props.canvasFill;
    this.canvas.renderAll();
    this.applyMockupColor();


    const inputProductColor = this.siteLayout.inputColor?.nativeElement;
    if (inputProductColor) {
      inputProductColor.style.backgroundColor = this.props.canvasFill;
      inputProductColor.value = this.props.canvasFill;
    }
    // this.siteLayout.IMG.nativeElement.innerHTML.backgroundColor = this.props.canvasFill;

    // this.canvas1.backgroundColor = this.props.canvasFill;
    // this.canvas1.renderAll();

    // }
  }

  public drawFill(): void {
    // if (!this.props.canvasImage) {
    // this.canvas.backgroundColor = this.props.canvasFill;
    this.canvas.renderAll();
    // this.canvas1.renderAll();

    // }
  }

  public extend(obj, id): void {
    obj.toObject = ((toObject) => {
      return function () {
        return fabric.util.object.extend(toObject.call(this), {
          id
        });
      };
    })(obj.toObject);
  }

  public productsTypeColor(): void {


    if (this.siteLayout.allColors === true) {

      this.props.canvasFill = this.siteLayout.arrColor[0];
      this.canvas.backgroundColor = this.siteLayout.arrColor[0];

    } else if (this.siteLayout.allColors === false) {

      this.props.canvasFill = this.siteLayout.productBrandColors[0];
      this.canvas.backgroundColor = this.siteLayout.productBrandColors[0];

      // this.canvas.renderAll();
    }
    this.applyMockupColor();

  }

  /*------------------------Фото футболки на модели------------------------*/

  private mockup: MockupRenderer | null = null;
  private mockupKey = '';

  /** Фото на модели для выбранного изделия и бренда (своё у бренда, иначе общее) */
  private findMockup(): { photo: string; mask: string } | null {
    const layout = this.siteLayout as any;
    const product = layout.products?.find((p) => p.type === this.props.canvasImage);
    const list = product?.mockups || [];
    const brand = layout.productBrands?.[layout.indexBrand];
    return (brand && list.find((m) => String(m.brandId) === String(brand.id ?? brand._id)))
      || list.find((m) => m.brandId == null) || null;
  }

  /** Перекрашивает футболку на фото: цвет — фоном холста, тени и фактура — слоем multiply поверх принта */
  public applyMockupColor(): void {
    if (!this.mockup || !this.canvas) { return; }
    const bg = this.mockup.render(this.props.canvasFill || '#ffffff');
    const opts = {
      left: 0, top: 0, originX: 'left', originY: 'top',
      scaleX: this.canvas.width / bg.width, scaleY: this.canvas.height / bg.height,
    };
    this.canvas.backgroundColor = null;
    this.canvas.setBackgroundImage(new fabric.Image(bg, opts), () => {});
    this.canvas.setOverlayImage(new fabric.Image(this.mockup.shade, { ...opts, globalCompositeOperation: 'multiply' }), () => {});
    this.canvas.controlsAboveOverlay = true;
    this.canvas.requestRenderAll();
  }

  public setCanvasImage(): void {
    const mock = this.findMockup();
    if (mock) {
      this.useWarp('photo|' + mock.photo + '|' + mock.mask,
        () => Promise.all([loadImage(mock.photo), loadImage(mock.mask)]).then(([ph, m]) => PrintWarp.fromPhoto(ph, m)));
      const key = mock.photo + '|' + mock.mask;
      if (key === this.mockupKey && this.mockup) {
        this.applyMockupColor();
        return;
      }
      this.mockupKey = key;
      MockupRenderer.load(mock.photo, mock.mask).then((r) => {
        if (this.mockupKey !== key) { return; }
        this.mockup = r;
        this.applyMockupColor();
      }).catch(() => {
        // фото не загрузилось — показываем обычный трафарет
        this.mockup = null;
        this.mockupKey = '';
        this.setStencilImage();
      });
      return;
    }
    this.mockup = null;
    this.mockupKey = '';
    this.setStencilImage();
    const url = this.props.canvasImage;
    if (url) { this.useWarp('stencil|' + url, () => loadImage(url).then((img) => PrintWarp.fromStencil(img))); }
  }

  /** Принт по рельефу: картинка изгибается по складкам и ловит тени ткани. Можно выключить. */
  public reliefOn = true;
  private warp: PrintWarp | null = null;
  private warpKey = '';
  private warpCache = new Map<string, Promise<PrintWarp>>();
  /** логическая ширина/высота холста (во время toDataURL fabric временно меняет width) */
  private logicalW = 0;
  private logicalH = 0;

  private useWarp(key: string, make: () => Promise<PrintWarp>): void {
    if (key === this.warpKey) { return; }
    this.warpKey = key;
    this.warp = null;
    if (!this.warpCache.has(key)) {
      const p = make();
      p.catch(() => this.warpCache.delete(key));
      this.warpCache.set(key, p);
    }
    this.warpCache.get(key).then((w) => {
      if (this.warpKey !== key) { return; }
      this.warp = w;
      this.canvas.requestRenderAll();
    }).catch(() => {});
  }

  /** Подменяем отрисовку объектов: рисуем принт отдельно, изгибаем по рельефу и кладём на футболку */
  private installPrintWarp(): void {
    const canvas: any = this.canvas;
    const orig = canvas._renderObjects.bind(canvas);
    const off = document.createElement('canvas');
    canvas._renderObjects = (ctx: CanvasRenderingContext2D, objects: any[]) => {
      const vpt = canvas.viewportTransform;
      if (vpt[0] === 1 && vpt[3] === 1) { this.logicalW = canvas.width; this.logicalH = canvas.height; }
      if (!this.reliefOn || !this.warp || !this.warp.hasRelief || !objects.length || !this.logicalW) {
        return orig(ctx, objects);
      }
      const W = ctx.canvas.width, H = ctx.canvas.height;
      if (off.width !== W || off.height !== H) { off.width = W; off.height = H; } else { off.getContext('2d').clearRect(0, 0, W, H); }
      const octx = off.getContext('2d', { willReadFrequently: true } as any) as CanvasRenderingContext2D;
      const t = ctx.getTransform();
      octx.setTransform(t);
      orig(octx, objects);
      octx.setTransform(1, 0, 0, 1, 0, 0);

      // где лежит принт (в пикселях холста)
      let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
      for (const o of objects) {
        if (!o || !o.visible) { continue; }
        for (const c of o.getCoords(true, true) as any[]) {
          const px = t.a * c.x + t.c * c.y + t.e, py = t.b * c.x + t.d * c.y + t.f;
          x1 = Math.min(x1, px); y1 = Math.min(y1, py); x2 = Math.max(x2, px); y2 = Math.max(y2, py);
        }
      }
      if (x1 < x2) {
        // весь кадр футболки в пикселях: логический размер × текущий масштаб
        const fw = this.logicalW * Math.hypot(t.a, t.b), fh = this.logicalH * Math.hypot(t.c, t.d);
        try { this.warp.apply(off, x1 - 4, y1 - 4, x2 - x1 + 8, y2 - y1 + 8, fw, fh); } catch { /* чужая картинка без CORS — рисуем как есть */ }
      }
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(off, 0, 0);
      ctx.restore();
    };
  }

  /** Старый способ: трафарет поверх заливки цветом */
  private setStencilImage(): void {
    if (this.canvas.overlayImage) {
      this.canvas.overlayImage = null;
      this.canvas.backgroundColor = this.props.canvasFill;
    }

    const image = this.props.canvasImage;
    this.canvas.setBackgroundImage(image,
      this.canvas.renderAll.bind(this.canvas), {
      opacity: 1,
      angle: 0,
      left: 0,
      top: 0,
      originX: 'left',
      originY: 'top',
      crossOrigin: 'anonymous',

      scaleX: this.canvas.width / 360,
      scaleY: this.canvas.height / 460,
      // width: this.siteLayout.canvasHtmlWidth,
      // height: this.siteLayout.canvasHtmlHeight + 93
      // crossOrigin: 'anonymous'
      // this.canvas.setBackgroundImage(img);
      // this.canvas.requestRenderAll();

    });


    // const square = new fabric.Rect({

    //   width: this.canvas.width - 2 * (this.canvas.width / 4.37 + this.canvas.width / 40),
    //   height: this.canvas.height - 2 * (this.canvas.width / 4.37 + this.canvas.width / 40),
    //   left: this.canvas.width / 40 + this.canvas.width / 4.37,
    //   top: this.canvas.width / 40 + this.canvas.width / 4.37,
    //   // borderColor: '#000',
    //   // fill: '#000',
    //   // Color: '#000',
    //   hasControls: false,
    //   lockMovementX: true,
    //   lockMovementY: true,
    //   // strokeWidth: 5,
    //   strokeDashArray: [7],
    //   stroke: '#474747',
    //   strokeWidth: 2,
    //   fill: 'rgba(0,0,0,0)',
    //   selectable: false,
    //   evented: false,

    // });

    // this.canvas.add(square);
    // // this.canvasCount -=1;
    // // this.canvas.renderAll();
    // // this.canvas.setActiveObject(square);

  }

  private randomId(): number {
    return Math.floor(Math.random() * 999999) + 1;
  }

  private addArrowUp(o, p): void {
    var arrow = '<img src="../assets/img/output-onlinepngtools-up.png" class="distance" style="position:absolute; top:' + p + 'px; left:' + (o - 5) + 'px; cursor:crosshair; width:10px; height:40px;"/>';
    $(".canvas-container").append(arrow);
    this.canvas.renderAll();
  }

  private addArrow(o, p): void {
    var arrow = '<img src="../assets/img/green-arrow-clipart-2.png" class="distance" style="position:absolute; top:' + o + 'px; left:' + p + 'px; cursor:crosshair; width:40px; height:10px;"/>';
    $(".canvas-container").append(arrow);
    this.canvas.renderAll();
  }

  private addDeleteBtn(x, y): void {

    $(".deleteBtn").remove();
    var btnLeft = x - this.left;
    var btnTop = y + this.top;
    var deleteBtn = '<img src="../assets/img/remove-icon-png-15.png" class="deleteBtn" style="position:absolute;top:' + btnTop + 'px;left:' + btnLeft + 'px;cursor:pointer;width:25px;height:25px;"/>';
    $(".canvas-container").append(deleteBtn);
    this.canvas.renderAll();
  }

  /*------------------------Global actions for element------------------------*/

  private getActiveStyle(styleName, object): any {
    object = object || this.canvas.getActiveObject();
    if (!object) { return ''; }

    if (object.getSelectionStyles && object.isEditing) {
      return (object.getSelectionStyles()[styleName] || '');
    } else {
      return (object[styleName] || '');
    }
  }


  private setActiveStyle(styleName, value: string | number, object: any) {
    object = object || this.canvas.getActiveObject() as any;
    if (!object) { return; }
    if (object.setSelectionStyles && object.isEditing) {
      const style = {};
      style[styleName] = value;

      if (typeof value === 'string') {
        if (value.includes('underline')) {
          object.setSelectionStyles({ underline: true });
        } else {
          object.setSelectionStyles({ underline: false });
        }

        if (value.includes('overline')) {
          object.setSelectionStyles({ overline: true });
        } else {
          object.setSelectionStyles({ overline: false });
        }

        if (value.includes('line-through')) {
          object.setSelectionStyles({ linethrough: true });
        } else {
          object.setSelectionStyles({ linethrough: false });
        }
      }

      object.setSelectionStyles(style);
      object.setCoords();

    } else {
      if (typeof value === 'string') {
        if (value.includes('underline')) {
          object.set('underline', true);
        } else {
          object.set('underline', false);
        }

        if (value.includes('overline')) {
          object.set('overline', true);
        } else {
          object.set('overline', false);
        }

        if (value.includes('line-through')) {
          object.set('linethrough', true);
        } else {
          object.set('linethrough', false);
        }
      }

      object.set(styleName, value);
    }

    object.setCoords();
    this.canvas.renderAll();
  }


  private getActiveProp(name): any {
    const object = this.canvas.getActiveObject();
    if (!object) { return ''; }

    return object[name] || '';
  }

  private setActiveProp(name, value): any {
    const object = this.canvas.getActiveObject();
    if (!object) { return; }
    object.set(name, value).setCoords();
    this.canvas.renderAll();
  }

  public clone(): void {
    // this.defoultUpdate()

    const activeObject = this.canvas.getActiveObject();
    const activeGroup = this.canvas.getActiveObjects();

    if (activeObject) {
      let clone;
      switch (activeObject.type) {
        case 'rect':
          clone = new fabric.Rect(activeObject.toObject());
          // this.canvasCount += 1;
          // console.log(this.canvasCount);
          break;
        case 'circle':
          clone = new fabric.Circle(activeObject.toObject());
          // this.canvasCount += 1;
          // console.log(this.canvasCount);
          break;
        case 'triangle':
          clone = new fabric.Triangle(activeObject.toObject());
          // this.canvasCount += 1;
          // console.log(this.canvasCount);
          break;
        case 'i-text':
          clone = new fabric.IText('', activeObject.toObject());
          // this.canvasCount += 1;
          // console.log(this.canvasCount);
          this.canvas.getActiveObject();

          break;
        case 'image':
          clone = fabric.util.object.clone(activeObject);
          // this.canvasCount += 1;
          // console.log(this.canvasCount);
          break;
      }
      if (clone) {
        this.canvas.add(clone);
        this.bringToFront();
        this.canvasCount += 1;
        console.log(this.canvasCount, 'figure');
        // this.selectItemAfterAdded(clone);
        // this.defoultUpdate();
        this.canvas.centerObjectH(clone);
        clone.top = this.canvas.width / 40 + this.canvas.width / this.b - this.canvas.width * this.a;
        this.canvas.getActiveObject();
      }
    }
  }

  private getId() {
    this.props.id = this.canvas.getActiveObject().toObject().id;
    this.canvas.toSVG();
  }

  public setId() {
    const val = this.props.id;
    const complete = this.canvas.getActiveObject().toObject();
    // console.log(complete);
    this.canvas.getActiveObject().toObject = () => {
      complete.id = val;
      return complete;
    };
  }


  public getDistance(): void {
    this.props.distance = this.getActiveStyle('distance', null) * 10;

  }

  public setDistance(): void {
    this.setActiveStyle('distance', parseInt(this.props.distance, 10) / 100, null);
  }

  public getOpacity(): void {
    this.props.opacity = this.getActiveStyle('opacity', null) * 100;
  }

  public setOpacity(): void {
    this.setActiveStyle('opacity', parseInt(this.props.opacity, 10) / 100, null);
  }

  public getFill(): void {
    this.props.fill = this.getActiveStyle('fill', null);
  }

  public setFill(): void {
    this.setActiveStyle('fill', this.props.fill, null);
  }

  public getCharSpacing(): void {
    this.props.charSpacing = this.getActiveStyle('charSpacing', null);
  }

  public setCharSpacing(): void {

    this.setActiveStyle('charSpacing', this.props.charSpacing, null);
  }

  public getFontSize(): void {
    this.props.fontSize = this.getActiveStyle('fontSize', null);
  }

  public setFontSize(): void {
    this.setActiveStyle('fontSize', parseInt(this.props.fontSize, 10), null);
  }

  public getBold(): void {
    this.props.fontWeight = this.getActiveStyle('fontWeight', null);
  }

  public setBold(): void {
    this.props.fontWeight = !this.props.fontWeight;
    this.setActiveStyle('fontWeight', this.props.fontWeight ? 'bold' : '', null);
  }

  public setFontStyle(): void {
    this.props.fontStyle = !this.props.fontStyle;
    if (this.props.fontStyle) {
      this.setActiveStyle('fontStyle', 'italic', null);
    } else {
      this.setActiveStyle('fontStyle', 'normal', null);
    }
  }

  public getTextDecoration(): void {
    this.props.TextDecoration = this.getActiveStyle('textDecoration', null);
  }

  public setTextDecoration(value): void {
    let iclass = this.props.TextDecoration;
    if (iclass.includes(value)) {
      iclass = iclass.replace(RegExp(value, 'g'), '');
    } else {
      iclass += ` ${value}`;
    }
    this.props.TextDecoration = iclass;
    this.setActiveStyle('textDecoration', this.props.TextDecoration, null);
  }

  public hasTextDecoration(value): boolean {
    return this.props.TextDecoration.includes(value);
  }

  public getTextAlign(): void {
    this.props.textAlign = this.getActiveProp('textAlign');
  }

  public setTextAlign(value): void {
    this.props.textAlign = value;
    this.setActiveProp('textAlign', this.props.textAlign);
  }

  public getFontFamily(): void {
    this.props.fontFamily = this.getActiveProp('fontFamily');
  }

  public setFontFamily(): void {
    this.setActiveProp('fontFamily', this.props.fontFamily);
  }

  /*System*/

  public removeSelected(): void {

    // if (this.canvasCount === 1 && this.objectTypeImage === 'image') {

    //   this.canvas.remove(...this.canvas.getObjects());

    //   $(".deleteBtn").remove();
    //   $(".distance").remove();
    //   $('#shadowSVG').prop('checked', false);
    //   this.siteLayout.shadowSVG = false;
    //   $('.owl-nav').show();
    //   $(".canvas").css("z-index", 0);
    //   this.siteLayout.toggle = false;
    //   this.disableBtn = false;
    //   this.canvasCount -= 1;

    // }

    const activeObject = this.canvas.getActiveObject();
    const activeGroup = this.canvas.getActiveObjects();

    // console.log(this.canvasCount);
    // this.dataService.scaleKey = 1;
    this.props.diametr = 300;




    this.objectType = false;




    if (activeObject) {
      this.canvas.remove(activeObject);
      this.canvasCount -= 1;
      // this.textString = '';
      console.log('REMOVE');

    } else if (activeGroup) {
      // console.log('group');
      this.canvas.discardActiveObject();
      activeGroup.forEach((object) => {
        this.canvas.remove(object);
      });
    } else if (activeObject.type === 'i-text') {
      this.intCountText -= 1;
    }

    // if (activeObject.type === 'i-text') {
    //   this.intCountText -= 1;
    //   // console.log(this.intCountText);
    // } 

    // console.log(activeObject.get('type'), activeObject.type, 'sssss');

    // this.siteLayout.firstImage = 2;

    if (this.canvasCount === 0) {
      this.siteLayout.isCarouselOpen = true;
      $('#shadowSVG').prop('checked', false);
      this.siteLayout.shadowSVG = false;
      $('.owl-nav').show();
      $(".canvas").css("z-index", 0);
      this.siteLayout.toggle = false;
      this.disableBtn = false;

    }

  }

  public bringToFront(): void {
    const activeObject = this.canvas.getActiveObject();
    const activeGroup = this.canvas.getActiveObjects();


    if (activeObject) {
      activeObject.bringToFront();
      // this.canvas.renderAll()
      // this.cleanSelect();
      // activeObject.opacity = 1;
    } else if (activeGroup) {
      this.canvas.discardActiveObject();
      activeGroup.forEach((object) => {
        object.bringToFront();
        // this.canvas.renderAll()
      });
    }
  }

  public sendToBack(): void {
    const activeObject = this.canvas.getActiveObject();
    const activeGroup = this.canvas.getActiveObjects();

    if (activeObject) {
      this.canvas.sendToBack(activeObject);
      // activeObject.sendToBack();
      this.canvas.renderAll();
      // this.cleanSelect();
      // activeObject.opacity = 1;
    } else if (activeGroup) {
      this.canvas.discardActiveObject();
      activeGroup.forEach((object) => {
        object.sendToBack();
        this.canvas.renderAll()

      });
    }
  }

  public confirmClear(): void {

    if (confirm('Are you sure?')) {
      // location.reload(); 
      this.canvas.remove(...this.canvas.getObjects());
      this.canvasCount = 0;
      $('.owl-nav').show();
      // $(".canvas").css("z-index", 0);
      this.disableBtn = false;
      this.siteLayout.toggle = false;
      // this.canvas.clear();
      // $(".distance").remove();

    }
  }

  public rasterize(): void {

    const image = new Image(360, 460);

    // const w = window.open('');
    // w.document.write(this.canvas.toSVG());

    image.src = this.canvas.toDataURL({ format: 'png', multiplier: 4 });
    // this.setCanvasImage();

    // const w = window.open();
    // w.document.write(
    //   `<div style='margin-top: 100px'>${image.outerHTML}</div>` 
    // // this.hello.nativeElement.innerHTML,

    // );

    this.reqImage = image.src;
    this.orderDatas.imageSrc = image.src;

    this.canvas.renderAll();

    const lastColor = this.props.canvasFill;




    // this.saveCanvasToJSON();

    this.canvas.backgroundImage = null;
    this.canvas.backgroundColor = null;
    // слой теней фото на модели не должен попасть в файл для печати
    this.canvas.overlayImage = null;




    this.canvas.renderAll();
    this.canvas.backgroundImage = null;

    // this.canvas.remove(...this.canvas.getObjects())

    // console.log(this.canvas.toSVG());
    let svgUrll

    switch (this.props.textCurved) {
      case 1:
        svgUrll = this.canvas.toSVG();
        // console.log(this.canvas.toSVG());


        break;

      case 2:
        svgUrll = this.canvas.toSVG().toString().replace(/<tspan/g, "<textPath xlink:href='#urve'><tspan").replace(/tspan>/g, "tspan></textPath>").replace(/tspan x="/g, 'tspan x="0*').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve" style="stroke').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve1" style="stroke');

        break;
    }

    // if (this.props.textCurved === 1) {
    //   svgUrll = this.canvas.toSVG();
    // } else if () {

    //   svgUrll = this.canvas.toSVG().toString().replace(/<tspan/i, "<textPath xlink:href='#urve'><tspan").replace(/tspan>/i, "tspan></textPath>").replace(/tspan x="/i, 'tspan x="0*').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve" style="stroke').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve1" style="stroke');
    // }


    // var svgUrl = this.canvas.toSVG().toString().replace(/<tspan/i, "<textPath xlink:href='#urve'><tspan").replace(/tspan>/i, "tspan></textPath>").replace(/tspan x="/i, 'tspan x="0*').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve" style="stroke').replace("</defs>", `</defs> ${this.path.toSVG()}`).replace('style="stroke', 'id = "urve1" style="stroke');


    // var svgUrl = this.canvas.toSVG().replace("<defs>", '').replace("</defs>", this.test);

    // console.log(svgUrl);
    // console.log(svgUrl);



    var svg_image = "data:image/svg+xml," + encodeURIComponent(svgUrll);



    this.reqImage1 = svg_image;


    //  this.canvas.getActiveObject().width;
    //  this.canvas.getActiveObject().height;

    // console.log(link.outerHTML);


    this.loadCanvasFromJSON();
    this.setCanvasImage();
    // this.setCanvasImage1();

    // this.canvas.backgroundColor = lastColor;

    const CANVAS = localStorage.getItem('Canvas');

  }

  public rasterizeSVG(): void {

    const image = new Image(360, 460);
    // image.scaleToWidth(150);
    // image.scaleToHeight(150);
    const w = window.open('');

    // this.canvas.toSVG()
    w.document.write(this.canvas.toSVG());

    var svgBlob = new Blob([this.canvas.toSVG()], { type: "image/svg+xml;charset=utf-8" });
    this.canvas.renderAll();

    var svgUrl = URL.createObjectURL(svgBlob);
    var link = document.createElement('a');
    link.href = svgUrl;

    link.download = image.outerHTML;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);



    // return 'data:image/svg+xml;utf8,' + encodeURIComponent(this.canvas.toSVG());

    //stackowerflow
    // var svgData = $("#figureSvg")[0].outerHTML;
    // var svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    // var svgUrl = URL.createObjectURL(svgBlob);
    // var downloadLink = document.createElement("a");
    // downloadLink.href = svgUrl;
    // downloadLink.download = "newesttree.svg";
    // document.body.appendChild(downloadLink);
    // downloadLink.click();
    // document.body.removeChild(downloadLink);

  }

  saveCanvasToJSON() {
    const json = JSON.stringify(this.canvas);
    // localStorage.setItem('Kanvas', json);
    // console.log('json');
    // console.log(json);

  }

  loadCanvasFromJSON() {
    // const CANVAS = localStorage.getItem('Kanvas');
    // console.log('CANVAS');
    // console.log(CANVAS);

    // // and load everything from the same json
    // this.canvas.loadFromJSON(CANVAS, () => {
    //   console.log('CANVAS untar');
    //   console.log(CANVAS);

    //   // making sure to render canvas at the end
    //   this.canvas.renderAll();

    //   // and checking if object's "name" is preserved
    //   console.log('this.canvas.item(0).name');
    //   console.log(this.canvas);
    // });

  }

  rasterizeJSON() {

    this.json = JSON.stringify(this.canvas, null, 2);

  }

  resetPanels() {
    this.textEditor = false;
    this.imageEditor = false;
    this.figureEditor = false;
  }

  // cloneCanvas() {
  //   this.canvas1.loadFromJSON(JSON.stringify(this.canvas),
  //     () => this.canvas1.renderAll());

  // }

}
