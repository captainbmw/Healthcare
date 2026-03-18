from django.urls import path
from django.contrib.auth import views as auth_views # Import Django's auth views
from clinc import views
from django.conf import settings
from django.conf.urls.static import static



urlpatterns = [
    path('', views.home, name="home"),
    path('register/', views.register, name="register"),
    
    path('login/', auth_views.LoginView.as_view(template_name='login.html'), name='login'),
    path('logout/', auth_views.LogoutView.as_view(template_name='logout.html'), name='logout'),
    path('dashboard/', views.dashboard_view, name='dashboard'),
    path('dashboard/settings/', views.settings_view, name='settings'),
    path('about', views.about, name="about"),
    path('patient/', views.register_patient, name="patient"),
    path('Doctor/', views.register_doctor, name="doctor"),
    path('crud/', views.patient_profile, name="patient_profile"),
    path('patients/', views.patient_list, name='patient_list'),
    path('register/clinic/', views.register_clinic, name='register_clinic'),
    path('manage/', views.clinic_dashboard, name='clinic_dashboard'),
    path('manage/analytics/', views.clinic_analytics, name='clinic_analytics'),
    path('profile/', views.patient_profile, name='my_profile'),
]+ static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)