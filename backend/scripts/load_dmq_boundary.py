import os
import json
import sys
from sqlalchemy import text

# Add project root to sys.path
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.database import SessionLocal

def load_dmq_boundary():
    # Caminos relativos al script
    geojson_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "../../frontend/public/data/dmq.geojson"))
    
    if not os.path.exists(geojson_path):
        print(f"Error: No se encontró el archivo en {geojson_path}")
        return

    with open(geojson_path, "r") as f:
        data = json.load(f)
    
    # Extraer la primera geometría del GeometryCollection
    if data.get("type") == "GeometryCollection" and data.get("geometries"):
        geom_data = data["geometries"][0]
    else:
        # Fallback si no es GeometryCollection
        geom_data = data

    db = SessionLocal()
    try:
        # 1. Limpiar tabla existente (idempotencia)
        db.execute(text("TRUNCATE TABLE dmq_boundary RESTART IDENTITY;"))
        
        # 2. Insertar usando ST_GeomFromGeoJSON
        # Aseguramos que sea MultiPolygon y tenga SRID 4326
        query = text("""
            INSERT INTO dmq_boundary (geom)
            VALUES (
                ST_Multi(
                    ST_SetSRID(
                        ST_GeomFromGeoJSON(:geom_json),
                        4326
                    )
                )
            );
        """)
        
        db.execute(query, {"geom_json": json.dumps(geom_data)})
        db.commit()
        print("✓ Límite del DMQ cargado exitosamente en PostGIS.")
        
        # 3. Verificación rápida
        count = db.execute(text("SELECT ST_NPoints(geom) FROM dmq_boundary;")).scalar()
        print(f"  Puntos cargados: {count}")
        
    except Exception as e:
        db.rollback()
        print(f"✗ Error cargando el límite del DMQ: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    load_dmq_boundary()
