import re
import unicodedata

# Lista de palabras vetadas (español general y jerga ecuatoriana ofensiva)
BAD_WORDS = {
    "verga", "careverga", "chucha", "hpta", "hijodeputa", "hijo de puta",
    "mierda", "pendejo", "pendeja", "marica", "maricon", "cabron", "cabrona",
    "puto", "puta", "culero", "culera", "pingo", "gonorrea", "malparido",
    "malparida", "bastardo", "bastarda", "mamaguevo", "mamabicho", "carepinga",
    "cojudo", "cojuda", "perra", "zorra", "estupido", "estupida", "chuchaqui",
    "carecuicas", "mamaverga"
}

def remove_accents(text: str) -> str:
    """Elimina tildes y diéresis de un texto de forma limpia."""
    nfkd_form = unicodedata.normalize('NFKD', text)
    return "".join([c for c in nfkd_form if not unicodedata.combining(c)])

def censor_text(text: str) -> str:
    """
    Normaliza el texto y censura palabras ofensivas reemplazándolas por asteriscos.
    Conserva los espacios dentro de frases vetadas para legibilidad.
    """
    if not text:
        return text

    # Creamos una copia para ir aplicando la censura
    censored_text = text
    
    # Para encontrar las coincidencias de manera robusta,
    # normalizamos todo el texto a minúsculas y sin tildes.
    normalized = remove_accents(text.lower())
    
    # Buscamos cada palabra vetada en el texto normalizado, ordenando de más larga a más corta
    # para evitar que sub-palabras intercepten frases complejas (ej. "hijo de puta" vs "puta").
    for word in sorted(BAD_WORDS, key=len, reverse=True):
        # Usamos expresión regular con límites de palabra para evitar censurar palabras parciales
        pattern = re.compile(r'\b' + re.escape(word) + r'\b', re.IGNORECASE)
        
        for match in pattern.finditer(normalized):
            start, end = match.span()
            # Obtenemos la palabra original del texto con su casing original
            original_word = censored_text[start:end]
            # Reemplazamos los caracteres no espaciados por asteriscos para conservar espacios
            censored_word = "".join(["*" if c != " " else " " for c in original_word])
            censored_text = censored_text[:start] + censored_word + censored_text[end:]
            
            # También debemos actualizar el texto normalizado para mantener los índices sincronizados
            normalized = normalized[:start] + censored_word + normalized[end:]
            
    return censored_text
