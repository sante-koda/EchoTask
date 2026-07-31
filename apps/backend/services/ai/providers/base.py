from abc import ABC, abstractmethod


class AIInsightProvider(ABC):

    @abstractmethod
    def analyze_transcript(self, transcript: str, meeting) -> str:
        pass
