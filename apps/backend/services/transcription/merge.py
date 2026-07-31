import logging

from .base import SegmentData, TranscriptionResult

logger = logging.getLogger(__name__)


def merge_transcripts(
    results: list[TranscriptionResult],
    chunk_offsets: list[float],
) -> TranscriptionResult:
    if not results:
        raise ValueError("No transcription results to merge")

    if len(results) != len(chunk_offsets):
        raise ValueError(
            f"Number of results ({len(results)}) does not match "
            f"number of chunk offsets ({len(chunk_offsets)})"
        )

    if len(results) == 1:
        return results[0]

    all_segments: list[SegmentData] = []
    language = results[0].language or "en"
    language_probability = results[0].language_probability or 0.95
    model_name = results[0].model_name or "whisper-large-v3"
    next_segment_index = 0

    for i, result in enumerate(results):
        offset = chunk_offsets[i]
        for seg in result.segments:
            all_segments.append(SegmentData(
                segment_index=next_segment_index,
                start_time=seg.start_time + offset,
                end_time=seg.end_time + offset,
                text=seg.text,
                speaker_label=seg.speaker_label,
                confidence=seg.confidence,
            ))
            next_segment_index += 1

    total_duration = all_segments[-1].end_time if all_segments else 0.0

    logger.info(
        "Transcript merge complete",
        extra={
            "chunk_count": len(results),
            "total_segments": len(all_segments),
            "total_duration": total_duration,
        },
    )

    return TranscriptionResult(
        language=language,
        language_probability=language_probability,
        duration=total_duration,
        segments=all_segments,
        raw_output=None,
        model_name=model_name,
    )
