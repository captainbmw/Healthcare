from django.db import models
import datetime
# Create your models here.
from django.contrib.auth.models import User

# This represents a Doctor
class Doctor(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    specialization = models.CharField(max_length=100)
    license_number = models.CharField(max_length=50, unique=True)
    contact_number = models.CharField(max_length=15)
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return f"Dr. {self.user.last_name} ({self.specialization})"


class Patient(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    profile_pic = models.ImageField(upload_to='profile_pics/', default='default.png', blank=True)
    address = models.TextField()
    blood_group = models.CharField(max_length=5)
    # SET TO NULL=TRUE TEMPORARILY
    date_of_birth = models.DateField(null=True, blank=True) 
    phone_number = models.CharField(max_length=15, default='0000000000')

    def __str__(self):
        return f"{self.user.username}'s Medical Profile"


class Clinic(models.Model):
    manager = models.OneToOneField(User, on_delete=models.CASCADE, related_name='managed_clinic')
    name = models.CharField(max_length=200)
    image = models.ImageField(upload_to='clinic_pics/', default='default_clinic.jpg')
    registration_number = models.CharField(max_length=100, unique=True)
    address = models.TextField()
    phone_number = models.CharField(max_length=15)
    is_verified = models.BooleanField(default=False)

    def __str__(self):
        return self.name