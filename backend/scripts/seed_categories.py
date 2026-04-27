from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.config import settings
from app.models.categories import Category

def seed_categories():
    engine = create_engine(settings.DATABASE_URL)
    Session = sessionmaker(bind=engine)
    session = Session()

    seed_data = [
        {"nombre": "Seguridad (Robos/Asaltos)", "tipo": "negativa", "icono": "shield-alert", "color_hex": "#E53E3E", "descripcion": "Reportes relacionados con robos, asaltos o actividades sospechosas."},
        {"nombre": "Movilidad (Baches/Semáforos)", "tipo": "negativa", "icono": "traffic-cone", "color_hex": "#ED8936", "descripcion": "Problemas con vias, baches, semáforos dañados, etc."},
        {"nombre": "Infraestructura Dañada", "tipo": "negativa", "icono": "building-crack", "color_hex": "#A0AEC0", "descripcion": "Daños en parques, veredas, postes, o infraestructura pública."},
        {"nombre": "Eventos Comunitarios", "tipo": "positiva", "icono": "calendar-heart", "color_hex": "#48BB78", "descripcion": "Eventos organizados por la comunidad."},
        {"nombre": "Ferias Barriales", "tipo": "positiva", "icono": "store", "color_hex": "#4299E1", "descripcion": "Ferias, mercaditos y emprendimientos locales."},
        {"nombre": "Limpieza Comunitaria", "tipo": "positiva", "icono": "sparkles", "color_hex": "#38B2AC", "descripcion": "Iniciativas de limpieza y reciclaje en el barrio."}
    ]

    try:
        # Check if already seeded
        if session.query(Category).first() is None:
            categories = [Category(**data) for data in seed_data]
            session.add_all(categories)
            session.commit()
            print("Categorías insertadas exitosamente.")
        else:
            print("Las categorías ya existen en la base de datos.")
    except Exception as e:
        session.rollback()
        print(f"Error al insertar categorías: {e}")
    finally:
        session.close()

if __name__ == "__main__":
    seed_categories()
