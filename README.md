# Galleguitas · Cuentas y liquidaciones de transporte

**IF Consultoria**　 /　 TypeScript · Cálculos financieros　 /　 Datos ficticios

Una empresa de transporte factura tres viajes juntos. ¿Cómo evita que la misma factura se sume tres veces? ¿Y qué pasa si el chofer ya recibió un adelanto?

Galleguitas separa lo que debe el cliente de lo que corresponde liquidar al chofer. Probá qué sucede cuando falta el importe de un viaje.

[**Abrir demo interactiva**](https://ifalliancegroup-a11y.github.io/galleguitas-demo/)　 ·　 [Video de 20 segundos](https://ifalliancegroup-a11y.github.io/galleguitas-demo/media/demo.mp4)　 ·　 [**Descargar demo**](https://github.com/ifalliancegroup-a11y/galleguitas-demo/archive/refs/heads/main.zip)　 ·　 [Código de la prueba](demos/galleguitas.mjs)

![Galleguitas · Adelanto descontado en la liquidación](media/paso-3.png)

### Probar sin instalar nada

[Abrí la demo en tu navegador](https://ifalliancegroup-a11y.github.io/galleguitas-demo/). Para usarla sin conexión, descargá el ZIP, descomprimilo y abrí **index.html**. Avanzá con el botón de la derecha o volvé al paso anterior para comparar. La interfaz recorre cuatro estados calculados por el código de la muestra.

| Captura | Acción | Resultado |
|---|---|---|
| [01](media/paso-1.png) | Asociar tres viajes a F-001 | La factura suma $180.000 una vez. |
| [02](media/paso-2.png) | Registrar un cobro de $50.000 | El cliente debe $130.000. El chofer conserva $18.000. |
| [03](media/paso-3.png) | Aplicar un adelanto de $3.000 | El neto del chofer baja a $15.000. |
| [04](media/paso-4.png) | Dejar el viaje C sin importe | El neto parcial es $9.000 y queda un viaje pendiente. |

## Arquitectura de la demostración

```mermaid
flowchart TD
  A["Factura y cobro"] --> B["Filtrar por empresa y fecha"]
  B --> C{"¿Identificador repetido?"}
  C -->|Datos iguales| D["Contar una vez"]
  C -->|Datos distintos| E["Detener el cálculo"]
  C -->|Nuevo| F["Sumar movimiento"]
  D --> G["Saldo del cliente"]
  F --> G
  H["Viajes, reintegros y adelantos"] --> I["Filtrar por chofer y período"]
  I --> J["Neto conocido y viajes pendientes"]
  J --> K["Vista de la demo"]
  G --> K
```

Los módulos de [cuentas corrientes](src/accounts/balance.ts) y [liquidaciones](src/settlements/settlement.ts) operan en centavos enteros. El primero valida fechas y separa cliente de proveedor. Una apertura desconocida deja el saldo sin determinar. El segundo recibe los importes ya calculados por viaje, filtra reintegros aprobados y señala viajes sin importe. Un pago duplicado interrumpe el cálculo.

Revisá las [cinco pruebas de saldos](src/accounts/balance.test.ts) y las [dos de liquidación](src/settlements/settlement.test.ts).

### Reproducir los resultados

Con Node.js 24 y npm, desde la carpeta descomprimida y sin instalar dependencias externas:

```sh
npm test
npm run build
```

El primer comando ejecuta las pruebas. El segundo vuelve a calcular los cuatro escenarios y genera `index.html` desde [la plantilla](plantilla.html). Para ensayar otros valores, ajustá los datos y las expectativas en [el programa de demostración](demos/galleguitas.mjs).

### Alcance y contacto

La muestra incluye código seleccionado del sistema y una interfaz creada para explicar sus reglas. Las capturas y el video corresponden a esa interfaz. La aplicación completa, las integraciones y los datos operativos permanecen privados.

**Juan Ignacio Barreiro** · Cofundador y desarrollador de software en IF Consultoria  
[Contame qué proceso querés mejorar](https://www.linkedin.com/in/juan-ignacio-barreiro-835a9144a/) · [Ver también CUCA App](https://github.com/ifalliancegroup-a11y/cuca-app-demo)

© 2026 IF Consultoria. Muestra para evaluación profesional. Todos los derechos reservados.
