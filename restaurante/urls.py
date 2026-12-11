from django.urls import path
from .views import home, filtrarpizza, allpizzas, allmasas, filtrarmasa, addpizza, login_view, panel_admin, logout_view, eliminar_pizza
from .views import stock_ingredientes, pizzas_json

urlpatterns = [
    path('', home, name='home'),
    # detalle de una pizza, p.ej. /pizza/3  (cover.html enlaza con {% url 'filtrarpizza' pizza.id %})
    # el formulario de "Comprar" del detalle también envía aquí sus datos (POST)
    path('pizza/<int:idPizza>', filtrarpizza, name='filtrarpizza'),
    path('all_pizza', allpizzas, name='all_pizza'),
    # AJAX: devuelve en JSON las pizzas filtradas por ingredientes (lo usa funciones.js)
    path('api/pizzas', pizzas_json, name='pizzas_json'),
    path('all_masas', allmasas, name='all_masas'),
    path('masa/<int:idMasa>', filtrarmasa, name='filtrarmasa'),
    path('addpizza', addpizza, name='addPizza'),
    path('login', login_view, name='login'),
    path('panel', panel_admin, name='panel_admin'),
    # panel: stock de ingredientes y registro de compras
    path('stock', stock_ingredientes, name='stock'),
    path('logout', logout_view, name='logout'),
    path('eliminarpizza', eliminar_pizza, name='eliminarPizza'),
]
