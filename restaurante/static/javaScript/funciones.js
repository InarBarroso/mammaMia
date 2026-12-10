// Codigo referente al formulario de eliminar pizzas

var deleteHandler = function(event){
        let minimoChecked;
        minimoChecked = false;
        let casillas = document.getElementsByClassName("pizzaEliminar");
        for(casilla of casillas){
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
formEliminar.addEventListener("submit", deleteHandler);