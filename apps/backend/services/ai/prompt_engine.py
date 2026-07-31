from typing import Optional

from .prompts.meeting_analysis import EXTRACTION_INSTRUCTIONS, PROMPT_VERSION, SYSTEM_PROMPT


class PromptEngine:
    def __init__(self):
        self.prompt_version = PROMPT_VERSION

    def build_analysis_prompt(
        self,
        meeting_title: str,
        meeting_description: str,
        transcript_segments: list[dict],
    ) -> str:
        context_parts = [
            f"Meeting: {meeting_title}",
        ]
        if meeting_description:
            context_parts.append(f"Description: {meeting_description}")
        context_parts.append(f"Total Segments: {len(transcript_segments)}")
        meeting_context = "\n".join(context_parts)

        segment_lines = []
        for seg in transcript_segments:
            segment_lines.append(
                f"Segment {seg['segment_index']} [{seg['start_time']} - {seg['end_time']}] "
                f"({seg['id']}): {seg['text']}"
            )
        transcript_text = "\n\n".join(segment_lines)

        prompt = f"{SYSTEM_PROMPT}\n\n---\n\n{EXTRACTION_INSTRUCTIONS}\n\n---\n\n{meeting_context}\n\n---\n\nTranscript:\n\n{transcript_text}"

        return prompt

    def get_prompt_version(self) -> str:
        return self.prompt_version
