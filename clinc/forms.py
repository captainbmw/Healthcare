from django import forms
from django.contrib.auth.models import User
from django.contrib.auth.forms import UserCreationForm # Add this
from .models import Patient, Doctor, Clinic



# clinc/forms.py
from django import forms
from django.contrib.auth.models import User

class UserRegisterForm(forms.ModelForm):
    # Define these as separate form fields with the password widget
    password1 = forms.CharField(label="Password", widget=forms.PasswordInput(attrs={'class': 'form-control'}))
    password2 = forms.CharField(label="Confirm Password", widget=forms.PasswordInput(attrs={'class': 'form-control'}))

    class Meta:
        model = User
        # ONLY list fields that actually exist in the User model here
        fields = ['username', 'first_name', 'last_name', 'email']

    # This method ensures the passwords match during validation
    def clean(self):
        cleaned_data = super().clean()
        p1 = cleaned_data.get("password1")
        p2 = cleaned_data.get("password2")
        if p1 and p2 and p1 != p2:
            raise forms.ValidationError("Passwords do not match")
        return cleaned_data

    # This method saves the password correctly (hashed)
    def save(self, commit=True):
        user = super().save(commit=False)
        user.set_password(self.cleaned_data["password1"]) # Use set_password to hash it!
        if commit:
            user.save()
        return user



class DoctorProfileForm(forms.ModelForm):
    class Meta:
        model = Doctor
        fields = ['specialization', 'license_number', 'contact_number']

class PatientRegistrationForm(forms.ModelForm):
    class Meta:
        model = Patient
        fields = ['date_of_birth', 'blood_group', 'address', 'phone_number']
        widgets = {
            'date_of_birth': forms.DateInput(attrs={'type': 'date', 'class': 'form-control'}),
            'address': forms.Textarea(attrs={'rows': 3, 'class': 'form-control'}),
            'blood_group': forms.Select(choices=[('A+', 'A+'), ('O+', 'O+')], attrs={'class': 'form-select'}),
        }




class PatientProfileForm(forms.ModelForm):
    class Meta:
        model = Patient
        # Added 'profile_pic' to your existing fields
        fields = ['profile_pic', 'phone_number', 'blood_group', 'date_of_birth', 'address']
        
        # Adding Bootstrap styling to the inputs
        widgets = {
            'phone_number': forms.TextInput(attrs={'class': 'form-control', 'placeholder': 'e.g. +123456789'}),
            'blood_group': forms.Select(attrs={'class': 'form-select'}),
            'date_of_birth': forms.DateInput(attrs={'class': 'form-control', 'type': 'date'}),
            'address': forms.Textarea(attrs={'class': 'form-control', 'rows': 2}),
            'profile_pic': forms.FileInput(attrs={'class': 'form-control', 'id': 'profilePicInput'}),
        }


class UserUpdateForm(forms.ModelForm):
    email = forms.EmailField()

    class Meta:
        model = User
        fields = ['first_name', 'last_name', 'email']

class PatientProfileForm(forms.ModelForm):
    class Meta:
        model = Patient
        fields = ['phone_number', 'blood_group', 'date_of_birth', 'address']

# clinc/forms.py
class ClinicRegisterForm(forms.ModelForm):
    class Meta:
        model = Clinic
        fields = ['name', 'image', 'registration_number', 'phone_number', 'address']