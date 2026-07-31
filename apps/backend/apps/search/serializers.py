from rest_framework import serializers


class SearchResultSerializer(serializers.Serializer):
    type = serializers.CharField()
    id = serializers.CharField()
    title = serializers.CharField()
    confidence = serializers.FloatField(default=0)

    meeting_id = serializers.CharField(required=False, allow_null=True)
    transcript_segment_id = serializers.CharField(required=False, allow_null=True)
    timestamp = serializers.FloatField(required=False, allow_null=True)


class SearchResponseSerializer(serializers.Serializer):
    query = serializers.CharField()
    results = SearchResultSerializer(many=True)
    total = serializers.IntegerField()
    page = serializers.IntegerField()
    total_pages = serializers.IntegerField()
