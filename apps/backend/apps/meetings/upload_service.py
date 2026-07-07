import os
import uuid
from pathlib import Path

from django.conf import settings

from .models import Meeting


ALLOWED_MIME_TYPES = {
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
    "audio/wave": "wav",
    "audio/x-wav": "wav",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/webm": "webm",
    "video/mp4": "mp4",
    "video/webm": "webm",
}

MAX_FILE_SIZE = 250 * 1024 * 1024


class UploadValidationError(Exception):
    pass


def validate_upload(file_obj):
    if file_obj.size == 0:
        raise UploadValidationError("File is empty.")

    if file_obj.size > MAX_FILE_SIZE:
        raise UploadValidationError("File exceeds the 250 MB size limit.")

    try:
        file_obj.seek(0)
        magic_buffer = file_obj.read(2048)
        file_obj.seek(0)
    except Exception:
        raise UploadValidationError("Could not read file.")

    import magic

    mime_type = magic.from_buffer(magic_buffer, mime=True)

    if mime_type not in ALLOWED_MIME_TYPES:
        raise UploadValidationError(
            f"Unsupported file type: {mime_type}. Supported formats: mp3, wav, m4a, mp4, webm."
        )

    ext = ALLOWED_MIME_TYPES[mime_type]

    if ext in ("mp4", "webm"):
        try:
            file_obj.seek(0)
            data = file_obj.read(32)
            file_obj.seek(0)
            is_video = data.startswith(b"\x00\x00") or b"ftyp" in data[:32] or b"webm" in data[:32]
            if not is_video:
                raise UploadValidationError(
                    f"Unsupported file container for {ext}. File appears to be corrupted or invalid."
                )
        except UploadValidationError:
            raise
        except Exception:
            raise UploadValidationError("Could not validate file container.")
    else:
        try:
            from mutagen import File as MutagenFile
            file_obj.seek(0)
            audio = MutagenFile(file_obj)
            if audio is None:
                raise UploadValidationError("File appears to be corrupted.")
            file_obj.seek(0)
        except UploadValidationError:
            raise
        except Exception:
            raise UploadValidationError("File appears to be corrupted.")

    return mime_type, ext


def sanitize_filename(filename):
    filename = os.path.basename(filename)
    name, ext = os.path.splitext(filename)
    safe_name = "".join(c if c.isalnum() or c in "._- " else "_" for c in name)
    safe_name = safe_name.strip() or "audio"
    return f"{safe_name}{ext}"


def generate_storage_path(meeting_id, original_filename):
    ext = os.path.splitext(original_filename)[1] or ".wav"
    unique_name = f"{uuid.uuid4().hex}{ext}"
    return f"meetings/{meeting_id}/{unique_name}"


def get_duration(file_obj):
    try:
        from mutagen import File as MutagenFile
        file_obj.seek(0)
        audio = MutagenFile(file_obj)
        file_obj.seek(0)
        if audio and hasattr(audio.info, "length"):
            return int(audio.info.length)
    except Exception:
        pass
    return None


def store_upload(meeting, file_obj, original_filename, mime_type):
    if meeting.storage_path:
        old_full_path = Path(settings.MEDIA_ROOT) / meeting.storage_path
        if old_full_path.exists():
            old_full_path.unlink()

    storage_path = generate_storage_path(meeting.id, original_filename)
    full_path = Path(settings.MEDIA_ROOT) / storage_path
    full_path.parent.mkdir(parents=True, exist_ok=True)

    file_obj.seek(0)
    with open(full_path, "wb") as dest:
        while chunk := file_obj.read(65536):
            dest.write(chunk)
    file_obj.seek(0)

    duration = get_duration(file_obj)

    meeting.original_filename = original_filename
    meeting.storage_path = storage_path
    meeting.mime_type = mime_type
    meeting.file_size = file_obj.size
    meeting.duration_seconds = duration
    meeting.upload_status = Meeting.UploadStatus.UPLOADED
    meeting.processing_status = Meeting.ProcessingStatus.UPLOADED
    meeting.last_processing_stage = Meeting.ProcessingStatus.UPLOADED
    meeting.save(update_fields=[
        "original_filename", "storage_path", "mime_type",
        "file_size", "duration_seconds", "upload_status",
        "processing_status", "last_processing_stage",
    ])

    return storage_path
