from django import forms
from .models import Pizza, TipoMasa, Ingrediente, User


class LoginForm(forms.Form):
    usuario = forms.CharField(
        label='Usuario',
        max_length=150,
        widget=forms.TextInput(attrs={'autocomplete': 'username'}),
        error_messages={
            'required': 'Introduce tu usuario.',
        },
    )

    password = forms.CharField(
        label='Contraseña',
        max_length=100,
        widget=forms.PasswordInput(attrs={'autocomplete': 'current-password'}),
        error_messages={
            'required': 'Introduce tu contraseña.',
        },
    )


class addPizzaForm(forms.ModelForm):
    # el precio lo escribimos a mano para que no deje poner un precio negativo o 0
    precio = forms.DecimalField(
        label='Precio',
        max_digits=6,
        decimal_places=2,
        min_value=0.01,
        widget=forms.NumberInput(attrs={'id': 'precio'}),
        error_messages={
            'required': 'Introduce el precio de la pizza.',
            'invalid': 'Introduce un número.',
            'min_value': 'El precio tiene que ser mayor que 0.',
        },
    )

    class Meta:
        model = Pizza
        fields = ['titulo', 'descripcion', 'precio', 'foto', 'tipo', 'ingredientes']

        widgets = {
            'titulo': forms.TextInput(attrs={'id': 'nombre'}),
            'descripcion': forms.Textarea(attrs={'id': 'detalles'}),
            'tipo': forms.Select(attrs={'id': 'tipoMasa'}),
            'ingredientes': forms.CheckboxSelectMultiple(),
        }


class CompraPizzaForm(forms.Form):
    # formulario para comprar una pizza desde su detalle: solo pide cuántas se quieren
    cantidad = forms.IntegerField(
        label='Cantidad',
        min_value=1,  # no se puede comprar 0 ni un número negativo
        initial=1,    # al entrar en la página el campo sale con un 1
        error_messages={
            'required': 'Indica cuántas pizzas quieres.',
            'invalid': 'Introduce un número entero.',
            'min_value': 'Como mínimo tienes que comprar 1 pizza.',
        },
    )