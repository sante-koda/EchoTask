class AIProviderError(Exception):
    pass


class RecoverableAIError(AIProviderError):
    pass


class NonRecoverableAIError(AIProviderError):
    pass


class AllProvidersFailed(AIProviderError):
    pass


class JSONParseError(AIProviderError):
    pass


class ValidationError(AIProviderError):
    def __init__(self, message: str, details: list | None = None):
        self.message = message
        self.details = details or []
        super().__init__(self.message)
