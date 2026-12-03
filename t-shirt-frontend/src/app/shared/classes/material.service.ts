declare var M
// export class MaterialService {
//     static toast(message: string) {
//         M.toast({ html: message })
//         // M.toast({html: 'I am a toast!', classes: 'rounded'});

//     }
// }

export class Material {



  /** Всплывающее сообщение (toast) */
  static mat(sms) {
    if (sms && typeof M !== 'undefined') {
      M.toast({ html: sms });
    }
  }

  static nav() {
    document.addEventListener('DOMContentLoaded', () => {
        var elems = document.querySelectorAll('.sidenav');
        var instances = M.Sidenav.init(elems, { edge: 'right' });
      });

   
  }

  static zoomImg() {

    document.addEventListener('DOMContentLoaded', function() {
        var elems = document.querySelectorAll('.materialboxed');
        var instances = M.Materialbox.init(elems, 275);
      });

  }

  static tab() {
    // Инициализируем каждую группу вкладок отдельно: если у вкладки нет содержимого, Materialize падает
    document.querySelectorAll('.tabs').forEach((el) => {
      try {
        M.Tabs.init(el, { swipeable: false, duration: 300, responsiveThreshold: Infinity });
      } catch (e) { /* вкладка без панели — пропускаем */ }
    });
  }

  static carousel() {
    document.addEventListener('DOMContentLoaded', function () {
      var elems = document.querySelectorAll('.carousel1');
      var instances = M.Carousel.init(elems, { 
        duration: 70,
        dist: -10,
        shift: 60,
        padding: 150,
        numVisible: 5,
        fullWidth: false,
        indicators: false,
        noWrap: false,
        onCycleTo: function (ele) {
          // console.log(ele);
          console.log((ele).index()); // the slide's index
        },
        interval: 1000 // default - interval: 6000
      });

      return 
    });
    document.addEventListener('DOMContentLoaded', function () {
      var elems = document.querySelectorAll('.carousel2');
      var instances = M.Carousel.init(elems, {
        duration: 70,
        dist: -30,
        shift: 30,
        padding: 55,
        numVisible: 5,
        fullWidth: false,
        indicators: false,
        noWrap: false,
        onCycleTo: null,
        interval: 1000 // default - interval: 6000
      });
    });

  } 

  // static reload() {
  //   $(window).resize(function(){location.reload();});

  // }

  static selectOpt() {
    document.addEventListener('DOMContentLoaded', function() {
      var elems = document.querySelectorAll('select');
      var instances = M.FormSelect.init(elems, {
        dropdown: 10
      });
    });
  }

  // document.addEventListener('DOMContentLoaded', function() {
  //   var elems = document.querySelectorAll('select');
  //   var instances = M.FormSelect.init(elems, options);
  // });

  static scrolSpy() {
    document.addEventListener('DOMContentLoaded', function() {
      var elems = document.querySelectorAll('.scrollspy');
      var instances = M.ScrollSpy.init(elems);
    });
  }

  static dropDown() {
    document.addEventListener('DOMContentLoaded', function() {
      var elems = document.querySelectorAll('.dropdown-trigger');
      var instances = M.Dropdown.init(elems, {

      });
    });
  }
  

}


