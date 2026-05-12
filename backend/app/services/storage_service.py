import uuid
from fastapi import UploadFile
from supabase import create_client, Client
from app.config import settings

# Inicializar cliente de Supabase
supabase: Client = create_client(settings.SUPABASE_URL, settings.SUPABASE_KEY)

class StorageService:
    BUCKET_NAME = "Reportes"

    @staticmethod
    async def upload_report_photo(file: UploadFile, user_id: str) -> str:
        """
        Sube una fotografía de reporte a Supabase Storage.
        Retorna la URL pública del archivo.
        """
        try:
            # Generar un nombre único para el archivo para evitar colisiones
            file_extension = file.filename.split(".")[-1] if "." in file.filename else "jpg"
            file_name = f"{user_id}/{uuid.uuid4()}.{file_extension}"
            
            # Leer contenido del archivo
            contents = await file.read()
            
            # Subir a Supabase
            # Content-type es importante para que el navegador sepa cómo renderizarlo
            res = supabase.storage.from_(StorageService.BUCKET_NAME).upload(
                path=file_name,
                file=contents,
                file_options={"content-type": file.content_type}
            )
            
            # Obtener URL pública (asumiendo que el bucket es público)
            public_url = supabase.storage.from_(StorageService.BUCKET_NAME).get_public_url(file_name)
            
            return public_url
        except Exception as e:
            print(f"Error uploading to Supabase: {e}")
            raise Exception("No se pudo subir la imagen al servidor de almacenamiento.")
        finally:
            # Resetear el cursor del archivo por si se necesita leer de nuevo
            await file.seek(0)

storage_service = StorageService()
