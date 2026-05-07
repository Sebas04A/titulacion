# Infraestructura

Este directorio contiene la configuración de infraestructura del proyecto Reportes Ciudadanos Quito.

## Base de Datos
Se utiliza `podman-compose` para levantar un contenedor con PostgreSQL 16 y PostGIS 3.4.
- Para iniciar: `podman-compose up -d`
- Para detener: `podman-compose down`

## Geodata (PMTiles)
El mapa base de la PWA se renderiza offline utilizando teselas vectoriales (PMTiles). Para generar el archivo `quito.pmtiles` que se sirve estáticamente, se extrae un subconjunto (bounding box) de la ciudad de Quito a partir de los builds globales de Protomaps hospedados en Source Cooperative.

### Procedimiento de Generación

1. Descargar la herramienta `go-pmtiles` desde [github.com/protomaps/go-pmtiles/releases](https://github.com/protomaps/go-pmtiles/releases).
2. Ejecutar el siguiente comando para extraer el bounding box del DMQ:

```bash
# Bounding Box de Quito: min_lon,min_lat,max_lon,max_lat
./pmtiles extract https://data.source.coop/protomaps/openstreetmap/tiles/v3.pmtiles frontend/public/tiles/quito.pmtiles --bbox=-78.9476819,-0.5956779,-78.1649035,0.2562735
```

3. El archivo resultante (`quito.pmtiles`, aprox 20-40 MB) debe ubicarse en `frontend/public/tiles/` para que la PWA lo precachee.
