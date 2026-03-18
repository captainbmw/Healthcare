from django.contrib import admin
from .models import Doctor
from .models import Patient
# Register your models here.



@admin.register(Doctor)
class DoctorAdmin(admin.ModelAdmin):
    list_display = ('user', 'specialization', 'license_number', 'is_available')
    list_filter = ('specialization', 'is_available')
    search_fields = ('user__last_name', 'license_number')





@admin.register(Patient)
class PatientAdmin(admin.ModelAdmin):
    # This creates the columns in your Admin dashboard
    list_display = ('user', 'blood_group', 'date_of_birth', 'phone_number')
    # Adds a search bar for usernames
    search_fields = ('user__username', 'blood_group')
    # Adds a sidebar to filter by blood type
    list_filter = ('blood_group',)

from django.contrib import admin
from .models import Clinic

@admin.register(Clinic)
class ClinicAdmin(admin.ModelAdmin):
    # This controls what columns you see in the list view
    list_display = ('name', 'registration_number', 'manager', 'is_verified')
    
    # This adds a sidebar filter
    list_filter = ('is_verified',)
    
    # This adds a search bar
    search_fields = ('name', 'registration_number')