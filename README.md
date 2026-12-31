# Mapa Vivo: frontend

Mapa global en vivo. Empieza como un globo con las nubes de hace unos minutos y llega hasta una celda de una hectárea, de 50 × 50 m o de 100 m².

## Uso

Requiere Node 22 o superior y el backend encendido en el puerto 4000.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. La dirección guarda la posición, así que se puede compartir.

## Publicar

Cada cambio en `main` se publica en GitHub Pages cuando están listos estos dos ajustes del repositorio:

1. En Settings > Pages, la fuente es GitHub Actions.
2. En Settings > Secrets and variables > Actions > Variables, `VITE_API_URL` tiene la dirección del backend.

## Qué se ve

- **Nubes**: cinco satélites geoestacionarios, con la antigüedad de la imagen en la leyenda. En Asia, el Índico y Oceanía la imagen es infrarroja, para que también funcione de noche.
- **Techos solos**: todos los edificios conocidos de Colombia sin ningún otro a menos de 100 m. De lejos se ve una muestra, y desde el zoom 10 salen todos. Un color más vivo indica que se nota mejor en el satélite. El backend los revisa todos los días con las imágenes nuevas, y la lista lleva a cada departamento.
- **Grupos pequeños**: conjuntos de 2 a 20 techos cercanos entre sí, sin ningún otro edificio a menos de 100 m. Salen en amarillo desde el zoom 10 y vienen de los datos de Google y Microsoft.
- **Coca por municipio**: hectáreas medidas por el SIMCI y laboratorios destruidos, con datos oficiales. La ficha trae la historia desde 2001, la tendencia y el rango probable del año siguiente. Solo se ve de lejos, porque el dato es del municipio entero y no de una casa.
- **Caseríos**: grupos de edificios que detectaron los modelos. Vienen apagados.
- **Aviones**: aparecen desde el zoom 5. Entre un dato y otro avanzan según su rumbo y velocidad.
- **Hoy**: foto diaria de todo el mundo de la NASA (NOAA-20 VIIRS), a 250 m por píxel y con las nubes de ese día. Cambia de fecha unas horas después de que el satélite pasa por la zona.
- **Más reciente**: de lejos, la foto diaria. Desde el zoom 12, la pasada de Sentinel-2 más nueva que está despejada en cada zona, a 10 m por cuadro.
- **Más nítida**: de lejos, un mosaico sin nubes de 2025. Desde el zoom 14, la versión de la foto de Esri con más detalle, aunque sea vieja. La leyenda dice su fecha.
- **Celda**: un clic muestra su código, sus coordenadas y cuándo pasó el satélite.

## Organización

```
src/data   llamadas al backend y conexión de aviones
src/map    estilo, capas y vista de MapLibre
src/ui     marco, leyenda y panel de la celda
src/lib    cálculos y textos
```

## Condiciones de las fuentes

adsb.fi solo admite uso personal no comercial y exige citarlo con enlace. El mosaico EOxCloudless es CC BY-NC-SA 4.0, solo para uso no comercial y con su cita visible. Las imágenes de Esri tienen sus propias condiciones. Hay que revisarlas todas antes de un uso comercial.

## Ramas

`main` tiene lo publicado y `developer` lo que está en curso. Cada función sale de `developer` en una rama `feature/nombre` y vuelve con un merge.
