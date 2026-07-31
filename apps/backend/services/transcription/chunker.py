import logging
import os
import subprocess
import tempfile
from dataclasses import dataclass
from pathlib import Path

logger = logging.getLogger(__name__)


@dataclass
class AudioChunk:
    index: int
    path: str
    start_offset: float
    duration: float


def get_audio_duration(audio_path: str) -> float:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "csv=p=0",
            audio_path,
        ],
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"Failed to probe audio duration: {result.stderr}"
        )
    return float(result.stdout.strip())


def normalize_audio(input_path: str, output_path: str) -> None:
    result = subprocess.run(
        [
            "ffmpeg", "-y", "-i", input_path,
            "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le",
            output_path,
        ],
        capture_output=True, text=True, timeout=300,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"FFmpeg normalization failed: {result.stderr}"
        )


def chunk_audio(
    audio_path: str,
    chunk_duration_minutes: int = 10,
    output_dir: str | None = None,
) -> list[AudioChunk]:
    path = Path(audio_path)
    if not path.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    total_duration = get_audio_duration(audio_path)
    chunk_duration_secs = chunk_duration_minutes * 60

    if total_duration <= 0:
        raise ValueError(f"Audio file has zero or negative duration: {total_duration}")

    if output_dir is None:
        output_dir = tempfile.mkdtemp(prefix="chunks_")
    else:
        os.makedirs(output_dir, exist_ok=True)

    chunks = []
    start = 0.0
    chunk_index = 0

    while start < total_duration:
        chunk_end = min(start + chunk_duration_secs, total_duration)
        actual_duration = chunk_end - start

        chunk_filename = f"chunk_{chunk_index:04d}.wav"
        chunk_path = os.path.join(output_dir, chunk_filename)

        result = subprocess.run(
            [
                "ffmpeg", "-y",
                "-ss", str(start),
                "-i", str(audio_path),
                "-t", str(actual_duration),
                "-c", "copy",
                chunk_path,
            ],
            capture_output=True, text=True, timeout=600,
        )
        if result.returncode != 0:
            raise RuntimeError(
                f"FFmpeg chunking failed at offset {start}s: {result.stderr}"
            )

        actual_chunk_duration = get_audio_duration(chunk_path)

        chunks.append(AudioChunk(
            index=chunk_index,
            path=chunk_path,
            start_offset=start,
            duration=actual_chunk_duration,
        ))

        chunk_size_mb = os.path.getsize(chunk_path) / (1024 * 1024)
        logger.info(
            "Chunk generated",
            extra={
                "chunk_index": chunk_index,
                "chunk_filename": chunk_filename,
                "extension": "wav",
                "codec": "pcm_s16le",
                "duration": actual_chunk_duration,
                "sample_rate": 16000,
                "channels": 1,
                "bitrate": 256000,
                "size_mb": round(chunk_size_mb, 4),
            },
        )

        start = chunk_end
        chunk_index += 1

    logger.info(
        "Audio chunking complete",
        extra={
            "total_duration": total_duration,
            "chunk_count": len(chunks),
            "chunk_duration_minutes": chunk_duration_minutes,
            "output_dir": output_dir,
        },
    )

    return chunks


def get_chunk_metadata(chunk_path: str) -> dict:
    result = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", (
                "format=duration,size,bit_rate,filename:"
                "stream=codec_name,sample_rate,channels"
            ),
            "-of", "json",
            chunk_path,
        ],
        capture_output=True, text=True, timeout=30,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"Failed to probe chunk metadata: {result.stderr}"
        )
    import json
    data = json.loads(result.stdout)
    fmt = data.get("format", {})
    streams = data.get("streams", [{}])
    stream = streams[0] if streams else {}
    return {
        "filename": fmt.get("filename", ""),
        "duration": float(fmt.get("duration", 0)),
        "size_bytes": int(fmt.get("size", 0)),
        "bit_rate": int(fmt.get("bit_rate", 0)),
        "codec": stream.get("codec_name", ""),
        "sample_rate": int(stream.get("sample_rate", 0)),
        "channels": int(stream.get("channels", 0)),
    }


def validate_chunk(chunk: AudioChunk) -> None:
    metadata = get_chunk_metadata(chunk.path)
    duration = metadata["duration"]
    if duration <= 0:
        raise ValueError(
            f"Chunk {chunk.index} has zero or negative duration: {duration}"
        )
    if not metadata["codec"]:
        raise ValueError(
            f"Chunk {chunk.index} has no decodable audio stream"
        )
    logger.info(
        "Chunk validated",
        extra={
            "chunk_index": chunk.index,
            "chunk_filename": metadata["filename"],
            "codec": metadata["codec"],
            "duration": metadata["duration"],
            "sample_rate": metadata["sample_rate"],
            "channels": metadata["channels"],
            "bit_rate": metadata["bit_rate"],
            "size_mb": round(metadata["size_bytes"] / (1024 * 1024), 4),
        },
    )


def cleanup_chunks(chunks: list[AudioChunk]) -> None:
    for chunk in chunks:
        try:
            if os.path.exists(chunk.path):
                os.remove(chunk.path)
                logger.debug("Cleaned up chunk file", extra={"path": chunk.path})
        except OSError:
            logger.warning(
                "Failed to clean up chunk file",
                extra={"path": chunk.path},
            )
