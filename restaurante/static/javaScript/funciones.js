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

//codigo referente al filtro de ingredientes de "Todas las pizzas" (AJAX con fetch)

// AJAX --> Función para obtener las pizzas filtradas usando fetch()
function obtenerPizzas() {
    let form = document.getElementById("filtro_ingredientes");
    document.getElementById("mensaje_filtro").textContent = "Cargando pizzas...";

    // construimos la URL con los ingredientes marcados: /api/pizzas?ingrediente=1&ingrediente=4
    let parametros = new URLSearchParams();
    let casillas = form.querySelectorAll("input[name='ingrediente']");
    for (let casilla of casillas) {
        if (casilla.checked) {
            parametros.append("ingrediente", casilla.value);
        }
    }

    // 1. Hacer la petición a nuestra vista de Django
    fetch(form.dataset.api + "?" + parametros.toString())
        // 2. Convertir la respuesta a JSON
        .then(response => response.json())
        // 3. Procesar los datos obtenidos
        .then(data => {
            console.log("Datos recibidos:", data);
            mostrarPizzas(data.pizzas, data.num_marcados);
            actualizarMarcados(data.num_marcados);
            document.getElementById("mensaje_filtro").textContent = "";

            // cambiamos la URL de la barra (sin recargar) para que al recargar o compartir salga el mismo filtro
            history.replaceState(null, "", form.action + (parametros.toString() ? "?" + parametros.toString() : ""));
        })
        // 4. Capturar errores si algo falla
        .catch(error => {
            console.error("Error al obtener las pizzas:", error);
            document.getElementById("mensaje_filtro").textContent = "No se han podido cargar las pizzas.";
        });
}

// Función para mostrar las pizzas (mismo HTML que pinta la plantilla allPizza.html)
function mostrarPizzas(pizzas, numMarcados) {
    let resultado = document.getElementById("resultado_pizzas");
    resultado.innerHTML = "";

    if (pizzas.length == 0) {
        let aviso = document.createElement("p");
        aviso.className = "sin_pizzas";
        if (numMarcados > 0) {
            aviso.textContent = "No hay ninguna pizza que lleve todos esos ingredientes.";
        } else {
            aviso.textContent = "Ahora mismo no hay pizzas disponibles.";
        }
        resultado.appendChild(aviso);
        return;
    }

    let vista = document.createElement("div");
    vista.id = "vista_pizzas";

    // Recorrer cada pizza y crear su tarjeta
    pizzas.forEach(pizza => {
        let seccion = document.createElement("section");

        if (pizza.foto) {
            let img = document.createElement("img");
            img.src = pizza.foto;
            img.alt = "Pizza " + pizza.titulo;
            seccion.appendChild(img);
        }

        // usamos textContent (y no innerHTML) para el texto, así un título con < o > no rompe la página
        let div = document.createElement("div");
        let h3 = document.createElement("h3");
        h3.textContent = pizza.titulo;
        let p = document.createElement("p");
        p.textContent = pizza.descripcion;
        let enlace = document.createElement("a");
        enlace.href = pizza.url;
        enlace.className = "boton";
        enlace.textContent = "Detalles";

        div.appendChild(h3);
        div.appendChild(p);
        div.appendChild(enlace);
        seccion.appendChild(div);
        vista.appendChild(seccion);
    });

    resultado.appendChild(vista);
}

// Actualiza el "(2 marcados)" del desplegable y enseña u oculta "Quitar filtro"
function actualizarMarcados(numMarcados) {
    let contador = document.getElementById("num_marcados");
    if (numMarcados == 0) {
        contador.textContent = "";
    } else if (numMarcados == 1) {
        contador.textContent = "(1 marcado)";
    } else {
        contador.textContent = "(" + numMarcados + " marcados)";
    }
    document.getElementById("quitar_filtro").style.display = numMarcados > 0 ? "" : "none";
}

var formFiltro = document.getElementById("filtro_ingredientes");
if (formFiltro != null) {
    // cada vez que se marca o desmarca un ingrediente pedimos las pizzas otra vez
    let casillasFiltro = formFiltro.querySelectorAll("input[name='ingrediente']");
    for (let casilla of casillasFiltro) {
        casilla.addEventListener("change", obtenerPizzas);
    }

    // el botón "Filtrar" ya no hace falta: las pizzas se actualizan solas al marcar un ingrediente.
    // Lo quitamos desde JavaScript (y no en la plantilla) para que, si el navegador no tiene
    // JavaScript, el botón siga ahí y el filtro funcione recargando la página como antes
    let botonFiltrar = formFiltro.querySelector("input[type='submit']");
    if (botonFiltrar != null) {
        botonFiltrar.remove();
    }

    // "Quitar filtro": desmarcamos todo y volvemos a pedir las pizzas
    document.getElementById("quitar_filtro").addEventListener("click", function(event) {
        event.preventDefault();
        for (let casilla of casillasFiltro) {
            casilla.checked = false;
        }
        obtenerPizzas();
    });
}

//codigo del carrusel de las pizzas mas vendidas (pagina de inicio)
const imagenCarrusel = document.getElementById("imagenCarrusel");
const tituloCarrusel = document.getElementById("tituloCarrusel");
const descripcionCarrusel = document.getElementById("descripcionCarrusel");
const enlaceCarrusel = document.getElementById("enlaceCarrusel");
const miniaturas = document.querySelectorAll(".miniatura");
miniaturas.forEach((miniatura) => {
    miniatura.addEventListener("click", (event) => {
        imagenCarrusel.src = event.currentTarget.src;
        imagenCarrusel.alt = event.currentTarget.alt;
        tituloCarrusel.textContent = event.currentTarget.dataset.titulo;
        descripcionCarrusel.textContent = event.currentTarget.dataset.descripcion;
        enlaceCarrusel.href = event.currentTarget.dataset.enlace;

        miniaturas.forEach((otra) => {
            otra.classList.remove("seleccionada");
        });
        event.currentTarget.classList.add("seleccionada");
    });
});

//codigo referente al formulario de stock de ingredientes: no dejar meter cantidades negativas

// Comprueba una casilla de cantidad: vale si está vacía o si es un número entero de 0 en adelante
function cantidadValida(casilla) {
    // badInput: el navegador no entiende lo escrito (por ejemplo, solo un "-")
    if (casilla.validity.badInput) {
        return false;
    }
    if (casilla.value == "") {
        return true; // las casillas vacías se ignoran al registrar
    }
    let numero = Number(casilla.value);
    return Number.isInteger(numero) && numero >= 0;
}

// Revisa todas las casillas: marca en rojo las incorrectas y enseña u oculta el aviso.
// Devuelve true si todas están bien
function revisarCantidades() {
    let casillas = document.querySelectorAll("#form_stock input[type='number']");
    let hayErrores = false;
    for (let casilla of casillas) {
        if (cantidadValida(casilla)) {
            casilla.classList.remove("cantidad_incorrecta");
        } else {
            casilla.classList.add("cantidad_incorrecta");
            hayErrores = true;
        }
    }

    let aviso = document.getElementById("aviso_stock");
    if (hayErrores) {
        aviso.textContent = "Las cantidades no pueden ser negativas: escribe números enteros a partir de 0.";
    } else {
        aviso.textContent = "";
    }
    return !hayErrores;
}

// No dejamos ni teclear el signo menos (ni "+", "e" o decimales, que un campo de número sí admite)
function bloquearTeclas(event) {
    let prohibidas = ["-", "+", "e", "E", ".", ","];
    if (prohibidas.includes(event.key)) {
        event.preventDefault();
    }
}

var formStock = document.getElementById("form_stock");
if (formStock != null) {
    let casillasStock = formStock.querySelectorAll("input[type='number']");
    for (let casilla of casillasStock) {
        casilla.addEventListener("keydown", bloquearTeclas);
        // "input": salta cada vez que cambia el valor (al escribir, al pegar o con las flechas)
        casilla.addEventListener("input", revisarCantidades);
    }

    // por si acaso, antes de enviar se vuelve a comprobar todo
    formStock.addEventListener("submit", function(event) {
        if (!revisarCantidades()) {
            event.preventDefault();
        }
    });
}
