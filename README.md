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
- **Aviones**: aparecen desde el zoom 5. Entre un dato y otro avanzan según su rumbo y velocidad.
- **Automática**: mosaico mundial sin nubes de 2025 y, desde el zoom 14, la foto de archivo actual, o la anterior si las nubes la tapan. Si ahí la foto está tapada por nubes, sigue con el mosaico. La leyenda dice cuál se está viendo.
- **Más reciente**: para cada zona, la pasada de Sentinel-2 más nueva que está despejada, a 10 m por cuadro. De cerca se ve suave porque no hay más detalle.
- **Más nítida**: foto de archivo de Esri. Compara la versión actual con la de 2023 y muestra la que tiene más detalle en la zona, aunque sea más vieja. La leyenda dice su fecha.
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
