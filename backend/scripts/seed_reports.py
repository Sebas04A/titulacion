"""
Seed script: inserta ~120 reportes de prueba distribuidos por Quito.
Cubre las 6 categorías, variedad de fechas y sectores reales de la ciudad.

Uso:
    micromamba run -n reportes-quito python scripts/seed_reports.py
    o
    micromamba activate reportes-quito && python scripts/seed_reports.py
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from app.config import settings
from datetime import datetime, timedelta
import random
import uuid

# ─── Configuración ───────────────────────────────────────────────────────────

# UUID del usuario que "crea" los reportes (sebas arcentales)
USER_ID = "8127801b-9958-4034-92f9-2e56e40197a1"

# Categorías: id → slug frontend
CATEGORIES = {
    1: "seguridad",
    2: "movilidad",
    3: "infraestructura",
    4: "eventos",
    5: "eventos",
    6: "eventos",
}

# ─── Sectores de Quito con coordenadas reales ─────────────────────────────────
# (lng, lat) — WGS84
SECTORES = {
    "La Mariscal":      (-78.4932, -0.2053),
    "El Ejido":         (-78.4978, -0.2102),
    "La Floresta":      (-78.4820, -0.2089),
    "González Suárez":  (-78.4780, -0.2001),
    "La Carolina":      (-78.4852, -0.1853),
    "El Inca":          (-78.4699, -0.1604),
    "Cotocollao":       (-78.5001, -0.0832),
    "Calderón":         (-78.4333, -0.0833),
    "Tumbaco":          (-78.4094, -0.2083),
    "Cumbayá":          (-78.4327, -0.1935),
    "Quitumbe":         (-78.5546, -0.3272),
    "Solanda":          (-78.5346, -0.2839),
    "El Condado":       (-78.5181, -0.0698),
    "Carapungo":        (-78.4430, -0.0504),
    "Chillogallo":      (-78.5450, -0.3000),
    "San Bartolo":      (-78.5250, -0.2650),
    "Iñaquito":         (-78.4900, -0.1700),
    "Bellavista":       (-78.4850, -0.1900),
    "Centro Histórico": (-78.5140, -0.2204),
    "La Recoleta":      (-78.5090, -0.2150),
    "Chimbacalle":      (-78.5120, -0.2400),
    "El Recreo":        (-78.5300, -0.2750),
    "Monteserrín":      (-78.4650, -0.1600),
    "Jipijapa":         (-78.4780, -0.1620),
}

# ─── Datos de reportes por categoría ─────────────────────────────────────────

SEGURIDAD_DATA = [
    ("Robo a transeúnte en la vía pública", "Se reportó un robo a mano armada cerca de la parada de bus. El sospechoso huyó en moto."),
    ("Presencia de personas sospechosas", "Grupo de individuos merodeando el parque durante la madrugada, generando inquietud."),
    ("Intento de asalto a vehículo", "Intentaron romper el vidrio de un vehículo estacionado para robar. El dueño espantó a los ladrones."),
    ("Robo de celular en semáforo", "Delincuente en moto arrebató el teléfono a una persona que esperaba cruzar la calle."),
    ("Asalto a local comercial", "Dos individuos ingresaron armados al minimarket y se llevaron el efectivo de la caja."),
    ("Vandalismo en propiedad privada", "Pintaron grafitis obscenos en la fachada del edificio residencial durante la noche."),
    ("Acoso callejero reportado", "Varias personas reportan acoso verbal y seguimiento cerca de la parada de buseta."),
    ("Robo de accesorios de vehículo", "Robaron los espejos retrovisores y las tapas de las ruedas de varios autos en el sector."),
    ("Persona sospechosa tomando fotos de casas", "Vecinos alertan sobre individuo que fotografiaba domicilios y registraba números de placa."),
    ("Robo de bicicleta encadenada", "A pesar del seguro, cortaron la cadena y se llevaron la bicicleta del parqueadero comunitario."),
    ("Actividad sospechosa en parqueadero", "Se observó un vehículo sin placas circulando lentamente por el parqueadero subterráneo."),
    ("Presencia de pandilla en parque", "Jóvenes con señas pandilleriles congregados en el parque impidiendo el paso de familias."),
    ("Robo a adulto mayor", "Le quitaron el bolso a una señora de avanzada edad cuando salía del banco."),
    ("Disparo escuchado en la zona", "Se escuchó una detonación cerca de la cancha. Nadie reportó heridos pero el pánico fue general."),
    ("Intento de secuestro exprés", "Conductor desconocido intentó subir a la fuerza a una persona cerca del ovalo."),
    ("Robo en unidad de transporte", "En el interior del bus metropolitano robaron carteras y celulares a varios pasajeros."),
    ("Pelea con arma blanca", "Riña entre individuos terminó con uno herido de arma blanca. Emergencias ya atendió el caso."),
    ("Alarma activada sin respuesta policial", "El sistema de alarma de la tienda lleva 2 horas activo y ninguna patrulla ha llegado."),
    ("Grafiti de amenaza en vivienda", "Pintaron en la puerta 'sabemos dónde vives', generando terror en la familia."),
    ("Distribuidor de sustancias cerca de escuela", "Se observa de manera frecuente a individuos vendiendo sustancias sospechosas a estudiantes."),
]

MOVILIDAD_DATA = [
    ("Bache peligroso en vía principal", "Enorme bache en la calzada que ya dañó varios vehículos. Sin señalización de advertencia."),
    ("Semáforo dañado causa caos vial", "El semáforo lleva 3 días sin funcionar, generando embotellamientos y casi accidentes."),
    ("Huecos en vía secundaria sin señalizar", "Serie de huecos profundos sin conos ni señales, causaron pinchazos a varios vehículos."),
    ("Acera rota impide paso de sillas de ruedas", "La acera tiene grietas profundas que impiden el tránsito de personas con movilidad reducida."),
    ("Inundación en calzada por lluvia", "El agua cubre medio carril por falta de drenaje. Varios vehículos se han quedado varados."),
    ("Señal de tránsito caída en vía", "Una señal de PARE cayó y nadie la ha levantado. Peligro de accidente inminente."),
    ("Derrumbe menor obstruye carril", "Pequeño derrumbe cubre parcialmente un carril desde anoche sin atención municipal."),
    ("Semáforo peatonal averiado", "El semáforo peatonal solo muestra rojo, impidiendo el cruce seguro a peatones."),
    ("Tapa de alcantarilla faltante", "Falta la tapa metálica de la alcantarilla, representa riesgo para vehículos y peatones."),
    ("Pintura vial borrada en cruce peatonal", "Las marcas del cruce peatonal son imperceptibles de noche, poniendo en riesgo a los peatones."),
    ("Árbol caído obstruye la vía", "Árbol grande cayó sobre la calle principal tras la tormenta de anoche. El tráfico está desviado."),
    ("Obra sin señalización adecuada", "Excavación abierta en la acera sin conos ni barreras, muy peligrosa de noche."),
    ("Exceso de velocidad en zona escolar", "Vehículos pasan a gran velocidad frente a la escuela en horario de entrada y salida."),
    ("Bus que no respeta parada", "El bus 15 no para en la parada oficial y la hace 50 metros más adelante, poniendo en riesgo a pasajeros."),
    ("Estacionamiento indebido bloquea salida", "Vehículo estacionado en zona prohibida bloquea la salida de emergencias del hospital."),
    ("Hundimiento de calzada progresivo", "La calzada se está hundiendo gradualmente. Ya hay una grieta de 20cm de profundidad."),
    ("Cruce sin visibilidad por mala señalización", "El cruce en T no tiene espejos ni señal de ceda el paso, provocando choques frecuentes."),
    ("Cable de luz colgante sobre la vía", "Un cable de alta tensión cuelga peligrosamente sobre la calzada a escasos metros del suelo."),
    ("Congestión permanente por cierre informal", "Personas instalan mesas en la calle sin permiso los fines de semana, bloqueando el tráfico."),
    ("Rotonda sin iluminación nocturna", "La rotonda no tiene luz y los choferes no ven a tiempo la señalización, causando accidentes."),
]

INFRAESTRUCTURA_DATA = [
    ("Luminaria quemada en parque", "El poste de luz del parque principal lleva semanas apagado, creando inseguridad nocturna."),
    ("Juegos infantiles en mal estado", "Los columpios tienen partes metálicas rotas y oxidadas. Un niño ya se cortó la semana pasada."),
    ("Basura acumulada en esquina", "Hay una montaña de basura en la esquina que lleva semanas sin recogerse. El olor es insoportable."),
    ("Alcantarilla tapada causa inundaciones", "La alcantarilla obstruida provoca que el agua se estanque en la calzada cada vez que llueve."),
    ("Parque deteriorado sin mantenimiento", "Los senderos del parque tienen grietas profundas, los bancos rotos y el área de juegos abandonada."),
    ("Edificio abandonado con escombros", "El edificio desocupado acumula escombros y atrae ratas y mosquitos al sector."),
    ("Fuga de agua en tubería pública", "Hay agua brotando del suelo desde hace días. Se está desperdiciando y dañando el pavimento."),
    ("Poste eléctrico inclinado peligrosamente", "El poste está inclinado casi 30 grados. Si cae podría causar un accidente grave."),
    ("Cancha deteriorada sin mantenimiento", "La cancha sintética está despegándose en varios puntos, causando caídas y lesiones."),
    ("Graffiti en mural comunitario", "Vandalizaron el mural que la comunidad pintó el año pasado. Necesita restauración urgente."),
    ("Baños públicos clausurados en parque", "Los servicios higiénicos del parque llevan meses cerrados sin explicación."),
    ("Contenedor de basura quemado", "Vandalizaron e incendiaron el contenedor municipal. Ahora la basura queda tirada en la calle."),
    ("Poste sin tapa expone cables", "La caja de conexiones del poste está abierta, exponiendo cables eléctricos al alcance de niños."),
    ("Vereda levantada por raíces de árbol", "Las raíces de un árbol antiguo levantaron la vereda creando escalones peligrosos."),
    ("Puente peatonal con barandas rotas", "Las barandas del puente peatonal están rotas en varios tramos. Es muy peligroso cruzarlo."),
    ("Área verde invadida por vehículos", "Personas estacionan en el área verde del barrio destruyendo el pasto y los caminos."),
    ("Canales de riego obstruidos", "Los canales de drenaje pluvial están taponados con basura, aumentando el riesgo de inundación."),
    ("Señalética de sector borrada", "Los rótulos de nombre de calles están ilegibles, dificultando la orientación en el sector."),
    ("Grietas en pared de contención", "La pared de contención tiene grietas preocupantes. Vecinos temen un deslizamiento en época de lluvia."),
    ("Parqueadero municipal sin iluminación", "El parqueadero público está completamente a oscuras de noche, propiciando robos."),
]

EVENTOS_DATA = [
    ("Festival de música barrial este fin de semana", "La asociación barrial organiza un festival con bandas locales. Entrada libre. Sábado 15h00."),
    ("Feria de emprendimientos locales", "Más de 30 emprendedores del sector exponen sus productos. Domingo desde las 10h00."),
    ("Minga comunitaria de limpieza", "Nos unimos para limpiar el parque principal. Trae escoba y guantes. Sábado 08h00."),
    ("Clase de yoga gratuita en el parque", "Instructor certificado ofrece clase de yoga al aire libre. Todos los sábados 07h30."),
    ("Inauguración de biblioteca comunitaria", "Abrimos la primera biblioteca del barrio con más de 500 libros donados. Viernes 17h00."),
    ("Tornero de ecuavóley inter-barrial", "Tres canchas activas, premios para los ganadores. Inscripciones abiertas hasta el jueves."),
    ("Vacunación masiva de mascotas", "El municipio ofrece vacunación antirrábica gratuita. Sábado de 09h00 a 16h00 en la plaza."),
    ("Taller de reciclaje para niños", "Actividad educativa gratuita para niños de 6 a 12 años. Plaza central, sábado 10h00."),
    ("Feria gastronómica del barrio", "Platos típicos de diferentes regiones del Ecuador. Entrada libre, sábado y domingo."),
    ("Charla sobre seguridad ciudadana", "El municipio y la policía presentan el plan de seguridad. Centro comunitario, miércoles 19h00."),
    ("Festival de danza folclórica", "Grupos de danza folclórica de todo Quito se presentan en el parque. Gratis para todos."),
    ("Siembra comunitaria de árboles", "Plantaremos 50 árboles nativos en el parque. Niños bienvenidos. Domingo 09h00."),
    ("Exposición fotográfica del barrio", "Fotógrafos locales muestran la historia del sector. Sala comunitaria, toda la semana."),
    ("Maratón solidaria 5K", "Carrera solidaria para recaudar fondos para el comedor comunitario. Domingo 07h00."),
    ("Taller de primeros auxilios gratuito", "Cruz Roja imparte taller práctico de primeros auxilios. Capacidad limitada. Martes 18h00."),
    ("Mercado de pulgas y trueque", "Intercambia o vende lo que ya no usas. Domingo de 09h00 a 15h00 en la plaza principal."),
    ("Presentación de obra de teatro infantil", "Compañía de teatro local presenta obra para niños. Entrada libre. Sábado 11h00."),
    ("Tarde deportiva inter-barrial", "Fútbol, básquet y vóley entre equipos del sector. Todo el día, domingo en la ciudadela deportiva."),
    ("Campaña de donación de ropa", "Recolectamos ropa en buen estado para familias necesitadas. Toda la semana en la junta barrial."),
    ("Noche de cine al aire libre", "Proyección de película ecuatoriana en el parque. Lleva tu cobija. Viernes 20h00."),
    ("Clase de zumba comunitaria", "Instructor voluntario da clase de zumba en el parque. Miércoles y viernes 06h30."),
    ("Feria del libro usado", "Compra, vende e intercambia libros usados. Sábado de 10h00 a 17h00 en el parque central."),
    ("Pintada de mural comunitario", "Artistas del barrio invitan a todos a pintar el nuevo mural. Domingo desde las 09h00."),
    ("Concurso de fotografía del barrio", "Participa con tu foto favorita del sector. Premio al ganador. Inscripciones hasta el viernes."),
    ("Campaña de reciclaje electrónico", "Deposita equipos electrónicos en desuso para reciclaje responsable. Sábado en la plaza."),
    ("Charla sobre huertos urbanos", "Aprende a cultivar tus propios alimentos en espacios pequeños. Gratis. Martes 18h00."),
    ("Festival de cometas", "Actividad familiar en el parque. Habrá cometas para niños. Domingo desde las 14h00."),
    ("Taller de computación para adultos mayores", "Clases gratuitas de computación básica para personas mayores. Lunes y miércoles 10h00."),
    ("Inauguración de nueva área verde", "El municipio inaugura el nuevo jardín del sector. Autoridades y vecinos invitados. Viernes 10h00."),
    ("Campeonato de ajedrez barrial", "Torneo de ajedrez abierto para todas las edades. Centro comunitario, sábado 14h00."),
]

# ─── Función auxiliar ─────────────────────────────────────────────────────────

def random_coord_near(lng, lat, radius_deg=0.008):
    """Devuelve coordenadas con variación aleatoria dentro de ~900m."""
    return (
        lng + random.uniform(-radius_deg, radius_deg),
        lat + random.uniform(-radius_deg, radius_deg),
    )


def random_date(days_back=90):
    """Fecha aleatoria en los últimos N días."""
    offset = random.randint(0, days_back * 24 * 60)  # minutos
    return datetime.utcnow() - timedelta(minutes=offset)


# ─── Script principal ─────────────────────────────────────────────────────────

def seed_reports():
    engine = create_engine(settings.DATABASE_URL)
    Session = sessionmaker(bind=engine)
    session = Session()

    try:
        count_before = session.execute(text("SELECT COUNT(*) FROM reports")).scalar()

        rows = []
        sector_names = list(SECTORES.keys())

        # Seguridad — 20 reportes (cat 1)
        for titulo, descripcion in SEGURIDAD_DATA:
            sector = random.choice(sector_names)
            base_lng, base_lat = SECTORES[sector]
            lng, lat = random_coord_near(base_lng, base_lat)
            rows.append({
                "id": str(uuid.uuid4()),
                "user_id": USER_ID,
                "category_id": 1,
                "titulo": titulo,
                "descripcion": descripcion,
                "lng": lng,
                "lat": lat,
                "direccion_texto": f"Sector {sector}, Quito",
                "estado": "activo",
                "fecha_reporte": random_date(60),
            })

        # Movilidad — 20 reportes (cat 2)
        for titulo, descripcion in MOVILIDAD_DATA:
            sector = random.choice(sector_names)
            base_lng, base_lat = SECTORES[sector]
            lng, lat = random_coord_near(base_lng, base_lat)
            rows.append({
                "id": str(uuid.uuid4()),
                "user_id": USER_ID,
                "category_id": 2,
                "titulo": titulo,
                "descripcion": descripcion,
                "lng": lng,
                "lat": lat,
                "direccion_texto": f"Sector {sector}, Quito",
                "estado": "activo",
                "fecha_reporte": random_date(60),
            })

        # Infraestructura — 20 reportes (cat 3)
        for titulo, descripcion in INFRAESTRUCTURA_DATA:
            sector = random.choice(sector_names)
            base_lng, base_lat = SECTORES[sector]
            lng, lat = random_coord_near(base_lng, base_lat)
            rows.append({
                "id": str(uuid.uuid4()),
                "user_id": USER_ID,
                "category_id": 3,
                "titulo": titulo,
                "descripcion": descripcion,
                "lng": lng,
                "lat": lat,
                "direccion_texto": f"Sector {sector}, Quito",
                "estado": "activo",
                "fecha_reporte": random_date(90),
            })

        # Eventos comunitarios (cats 4, 5, 6) — 30 reportes
        for i, (titulo, descripcion) in enumerate(EVENTOS_DATA):
            sector = random.choice(sector_names)
            base_lng, base_lat = SECTORES[sector]
            lng, lat = random_coord_near(base_lng, base_lat)
            cat_id = random.choice([4, 5, 6])
            rows.append({
                "id": str(uuid.uuid4()),
                "user_id": USER_ID,
                "category_id": cat_id,
                "titulo": titulo,
                "descripcion": descripcion,
                "lng": lng,
                "lat": lat,
                "direccion_texto": f"Sector {sector}, Quito",
                "estado": "activo",
                "fecha_reporte": random_date(30),
            })

        # Insertar con SQL directo (geoalchemy2 convierte WKT→geometry)
        for r in rows:
            session.execute(text("""
                INSERT INTO reports (id, user_id, category_id, titulo, descripcion,
                                     location, direccion_texto, estado, fecha_reporte)
                VALUES (
                    CAST(:id AS uuid), CAST(:user_id AS uuid), :category_id,
                    :titulo, :descripcion,
                    ST_SetSRID(ST_MakePoint(:lng, :lat), 4326),
                    :direccion_texto, :estado, :fecha_reporte
                )
            """), {
                "id": r["id"],
                "user_id": r["user_id"],
                "category_id": r["category_id"],
                "titulo": r["titulo"],
                "descripcion": r["descripcion"],
                "lng": r["lng"],
                "lat": r["lat"],
                "direccion_texto": r["direccion_texto"],
                "estado": r["estado"],
                "fecha_reporte": r["fecha_reporte"],
            })

        session.commit()
        count_after = session.execute(text("SELECT COUNT(*) FROM reports")).scalar()
        print(f"✓ Reportes insertados: {count_after - count_before}")
        print(f"  Total en BD ahora: {count_after}")

    except Exception as e:
        session.rollback()
        print(f"✗ Error: {e}")
        raise
    finally:
        session.close()


if __name__ == "__main__":
    seed_reports()
