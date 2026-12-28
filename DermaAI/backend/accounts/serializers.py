from django.contrib.auth.models import User
from rest_framework import serializers
from .models import UserProfile

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    age = serializers.IntegerField(required=False, allow_null=True, min_value=1, max_value=120)
    class Meta:
        model = User
        fields = ("id", "username", "email", "first_name", "last_name", "password", "age")
    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError("An account with this email already exists.")
        return value
    def create(self, validated_data):
        age = validated_data.pop("age", None)
        password = validated_data.pop("password")
        user = User.objects.create_user(password=password, **validated_data)
        UserProfile.objects.create(user=user, age=age)
        return user

class ProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source="user.username", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)
    is_staff = serializers.BooleanField(source="user.is_staff", read_only=True)
    first_name = serializers.CharField(source="user.first_name", required=False)
    last_name = serializers.CharField(source="user.last_name", required=False)
    class Meta:
        model = UserProfile
        fields = ("username", "email", "is_staff", "first_name", "last_name", "age", "skin_tone", "skin_type", "city", "country", "emergency_contact_name", "emergency_contact_phone", "emergency_contact_relationship")
    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        for key, value in user_data.items():
            setattr(instance.user, key, value)
        if user_data:
            instance.user.save()
        return super().update(instance, validated_data)
