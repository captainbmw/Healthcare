from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth.decorators import login_required, user_passes_test
from .forms import PatientRegistrationForm, DoctorProfileForm
from django.contrib.admin.views.decorators import staff_member_required
# Create your views here.
def home(request):
    return render(request, 'index.html')


from django.contrib import messages
from .forms import UserRegisterForm

def register(request):
    if request.method == 'POST':
        u_form = UserRegisterForm(request.POST)
        p_form = PatientProfileForm(request.POST)
        
        if u_form.is_valid() and p_form.is_valid():
            # 1. Save the User (UserRegisterForm handles first_name, last_name, and password hashing)
            user = u_form.save()
            
            # 2. Save the Patient profile
            patient = p_form.save(commit=False)
            patient.user = user  # Link the new user to the patient profile
            patient.save()
            
            # Get the name for the success message
            full_name = user.get_full_name()
            display_name = full_name if full_name else user.username
            
            messages.success(request, f'Account created for {display_name}!')
            return redirect('login')
    else:
        u_form = UserRegisterForm()
        p_form = PatientProfileForm()
        
    return render(request, 'register.html', {
        'u_form': u_form, 
        'p_form': p_form
    })

from .models import Patient

@login_required
def register_patient(request):
    # Try to get the existing patient profile, or None if it doesn't exist
    try:
        instance = request.user.patient
    except Patient.DoesNotExist:
        instance = None

    if request.method == 'POST':
        # 'instance=instance' tells Django to update the old record if it exists
        form = PatientRegistrationForm(request.POST, instance=instance)
        if form.is_valid():
            patient = form.save(commit=False)
            patient.user = request.user
            patient.save()
            return redirect('patient_profile') 
    else:
        form = PatientRegistrationForm(instance=instance)
    
    return render(request, 'register_patient.html', {'form': form})

def register_doctor(request):
    if request.method == 'POST':
        u_form = UserRegisterForm(request.POST) # Reuse your existing user form
        d_form = DoctorProfileForm(request.POST)
        
        if u_form.is_valid() and d_form.is_valid():
            user = u_form.save(commit=False)
            user.set_password(u_form.cleaned_data.get('password1'))
            user.save()
            
            doctor = d_form.save(commit=False)
            doctor.user = user
            doctor.save()
            
            return redirect('login')
    else:
        u_form = UserRegisterForm()
        d_form = DoctorProfileForm()
        
    return render(request, 'register_doctor.html', {
        'u_form': u_form,
        'd_form': d_form
    })



from django.contrib import messages
from .models import Patient
from .forms import PatientProfileForm

from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import Patient
from .forms import PatientProfileForm

@login_required
def patient_profile(request):
    user = request.user
    # Safely get the patient object or None
    patient = getattr(user, 'patient', None)

    if request.method == 'POST':
        # 1. Handle Account Deletion
        if 'delete_profile' in request.POST:
            user.delete()
            messages.success(request, "Your account has been deleted.")
            return redirect('home')

        # 2. Handle Profile Update
        form = PatientProfileForm(request.POST, request.FILES, instance=patient)
        if form.is_valid():
            # commit=False allows us to link the user before saving to DB
            profile = form.save(commit=False)
            if not patient:
                profile.user = user  # Link the logged-in user to the new Patient record
            profile.save()
            
            messages.success(request, "Profile updated successfully!")
            return redirect('patient_profile')
    else:
        # For GET requests, show the existing data
        form = PatientProfileForm(instance=patient) if patient else PatientProfileForm()

    return render(request, 'patient_profile.html', {
        'form': form,
        'patient': patient,
        'user': user,
    })


from django.shortcuts import render
from django.contrib.auth.decorators import login_required, user_passes_test
from .models import Patient

# Optional: Only allow staff or superusers to see the list
def is_staff(user):
    return user.is_staff

# We add 'login_url' here to override the default /accounts/login/ behavior
@login_required(login_url='login') 
@user_passes_test(is_staff, login_url='login')
def patient_list(request):
    patients = Patient.objects.all().select_related('user')
    
    return render(request, 'patient_list.html', {
        'patients': patients
    })



from django.shortcuts import render
from django.contrib.auth.decorators import login_required
from .models import Patient, Clinic

@login_required(login_url='login')
def dashboard_view(request):
    # Context dictionary to pass data to the template
    context = {
        'welcome_name': request.user.first_name if request.user.first_name else request.user.username,
    }

    if request.user.is_staff:
        # Data for Doctors/Staff
        context['is_staff'] = True
        context['patient_count'] = Patient.objects.count()
        context['recent_patients'] = Patient.objects.all().select_related('user').order_by('-id')[:5]
    else:
        # Data for regular Patients
        context['is_staff'] = False
        try:
            context['my_profile'] = request.user.patient
        except Patient.DoesNotExist:
            context['my_profile'] = None

    return render(request, 'dashboard.html', context)

def about(request):
    return render(request, 'about.html')

from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .forms import UserUpdateForm, PatientProfileForm # You'll need an update form

@login_required
def settings_view(request):
    # Try to get the patient, or set to None if they are just a User/Admin
    patient_obj = getattr(request.user, 'patient', None)

    if request.method == 'POST':
        u_form = UserUpdateForm(request.POST, instance=request.user)
        # Use a new Patient object if one doesn't exist
        p_form = PatientProfileForm(request.POST, instance=patient_obj)

        if u_form.is_valid() and p_form.is_valid():
            u_form.save()
            # Link user to patient if creating for the first time
            new_patient = p_form.save(commit=False)
            new_patient.user = request.user
            new_patient.save()
            
            messages.success(request, "Settings updated!")
            return redirect('settings')
    else:
        u_form = UserUpdateForm(instance=request.user)
        p_form = PatientProfileForm(instance=patient_obj)

    return render(request, 'dashboard_settings.html', {
        'u_form': u_form,
        'p_form': p_form,
        'patient': patient_obj
    })

from django.shortcuts import render, redirect
from django.contrib import messages
from .forms import UserRegisterForm, ClinicRegisterForm

def register_clinic(request):
    if request.method == 'POST':
        u_form = UserRegisterForm(request.POST)
        c_form = ClinicRegisterForm(request.POST)
        
        if u_form.is_valid() and c_form.is_valid():
            # 1. Save the User first
            user = u_form.save()
            
            # 2. Process Clinic form but don't save to DB yet
            clinic = c_form.save(commit=False)
            
            # 3. Link the clinic to the newly created manager
            clinic.manager = user
            
            # 4. Save clinic to DB
            clinic.save()
            
            messages.success(request, f'Clinic "{clinic.name}" has been registered and is pending verification.')
            return redirect('clinic_dashboard')
        else:
            # This prints the EXACT error to your terminal (Check your VS Code/CMD)
            print("USER ERRORS:", u_form.errors)
            print("CLINIC ERRORS:", c_form.errors)
            messages.error(request, "Registration failed. Please check the terminal or form fields.")
    else:
        u_form = UserRegisterForm()
        c_form = ClinicRegisterForm()
        
    return render(request, 'register_clinic.html', {
        'u_form': u_form,
        'c_form': c_form
    })


@staff_member_required
def clinic_dashboard(request):
    clinics = Clinic.objects.all()
    
    # Handle Edit or Delete via POST
    if request.method == 'POST':
        action = request.POST.get('action')
        pk = request.POST.get('clinic_id')
        clinic = get_object_or_404(Clinic, pk=pk)

        if action == 'edit':
            form = ClinicRegisterForm(request.POST, request.FILES, instance=clinic)
            if form.is_valid():
                form.save()
                messages.success(request, "Updated successfully!")
        
        elif action == 'delete':
            clinic.delete()
            messages.success(request, "Clinic removed.")
            
        return redirect('clinic_dashboard')

    return render(request, 'clinic_dashboard.html', {'clinics': clinics, 'form': ClinicRegisterForm()})


from django.db.models import Count, Q
from .models import Clinic
from django.contrib.admin.views.decorators import staff_member_required

@staff_member_required
def clinic_analytics(request):
    # Summary Metrics
    total_clinics = Clinic.objects.count()
    verified_clinics = Clinic.objects.filter(is_verified=True).count()
    pending_clinics = Clinic.objects.filter(is_verified=False).count()
    
    # Calculate verification percentage
    if total_clinics > 0:
        verification_rate = (verified_clinics / total_clinics) * 100
    else:
        verification_rate = 0

    context = {
        'total_clinics': total_clinics,
        'verified_clinics': verified_clinics,
        'pending_clinics': pending_clinics,
        'verification_rate': round(verification_rate, 1),
    }
    return render(request, 'analytics.html', context)





