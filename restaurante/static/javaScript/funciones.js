//bloqueo de inicio de sesion si no es @gmail.com

function correoHandler(event) {
    let usuario = document.getElementById("id_usuario").value;

    if (!usuario.endsWith("@gmail.com")) {
        alert("El correo debe terminar con @gmail.com");
        event.preventDefault();
    }
}

let formLogin = document.getElementById("form_login");
if (formLogin != null) {
    formLogin.addEventListener("submit", correoHandler);
}

//codigo referente al formulario de eliminar pizzas

var deleteHandler = function(event){
        let minimoChecked;
        minimoChecked = false;
        let casillas = document.getElementsByClassName("pizzaEliminar");
        for(let casilla of casillas){
            if(casilla.checked){
                minimoChecked = true;
            }
        }
        
        if (minimoChecked == false){
            event.preventDefault();
            alert("Debes seleccionar al menos una pizza para eliminar");

        }
        else{
            alert("Se procede a la eliminación");
        }
        
    };
    

var formEliminar = document.getElementById("formEliminarPizza");
if (formEliminar != null) {
    formEliminar.addEventListener("submit", deleteHandler);
}