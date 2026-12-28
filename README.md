# Mapa Vivo: frontend

Mapa global en vivo. Empieza como un globo con las nubes de hace unos minutos y llega hasta una celda de una hectárea o de 100 m².

## Uso

Requiere Node 22 o superior y el backend encendido en el puerto 4000.

```bash
npm install
npm run dev
```

Abre `http://localhost:5173`. La dirección guarda la posición, así que se puede compartir.

Para publicar, define `VITE_API_URL` con la dirección del backend y ejecuta `npm run build`.
