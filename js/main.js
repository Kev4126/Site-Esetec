(function() {
    'use strict';
    window.addEventListener('load', function() {
      // Get the forms we want to add validation styles to
      var forms = document.getElementsByClassName('needs-validation');
      // Loop over them and prevent submission
      var validation = Array.prototype.filter.call(forms, function(form) {
        form.addEventListener('submit', function(event) {
          if (form.checkValidity() === false) {
            event.preventDefault();
            event.stopPropagation();
          }
          form.classList.add('was-validated');
        }, false);
      });
    }, false);
  
  })();


      $("#email").keyup(function(){
        if(validationEmail()){
          $("#email").css("border", "2px solid green");
          $("#errorMail").html('<p class=""></p>')
  
        }else{
          $("#email").css("border", "2px solid red");
          $("#errorMail").html('<p class="text-danger">format de mail invalide </p>')
        }
      });
  

    
  
    function validationEmail(){
      var email = $("#email").val();
      var chars = /^([\w-\.]+@([\w-]+\.)+[\w-]{2,4})?$/
      if(chars.test(email)){
        return true;
      }else{
        return false;
      }
    }

  
    $('#contact-phone').formatter({
        'pattern': '{{99}}-{{99}}-{{99}}-{{99}}',
        
      });
  
//   var cleave = new Cleave('#contact-phone', {
//       delimiter: '-',
//   blocks: [2, 2, 2, 2],
//   });


