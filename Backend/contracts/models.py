from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator
from decimal import Decimal

class Vendor(models.Model):
    name = models.CharField(max_length=200)
    contact_person = models.CharField(max_length=100, null=True, blank=True)
    email = models.EmailField()
    phone = models.CharField(max_length=20, null=True, blank=True)
    address = models.TextField(null=True, blank=True)
    rating = models.DecimalField(
        max_digits=3, 
        decimal_places=2, 
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('5.00'))],
        default=0.00
    )
    certification = models.CharField(max_length=200, null=True, blank=True)
    years_in_business = models.IntegerField(null=True, blank=True)
    services_offered = models.TextField(null=True, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

class Equipment(models.Model):
    EQUIPMENT_STATUS_CHOICES = (
        ('ACTIVE', 'Active'),
        ('MAINTENANCE', 'Under Maintenance'),
        ('INACTIVE', 'Inactive'),
        ('RETIRED', 'Retired'),
    )
    
    equipment_id = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=200)
    model = models.CharField(max_length=100, null=True, blank=True)
    manufacturer = models.CharField(max_length=100, null=True, blank=True)
    serial_number = models.CharField(max_length=100, unique=True)
    location = models.CharField(max_length=200)
    department = models.CharField(max_length=100, null=True, blank=True)
    purchase_date = models.DateField(null=True, blank=True)
    warranty_expiry = models.DateField(null=True, blank=True)
    cost = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    status = models.CharField(max_length=20, choices=EQUIPMENT_STATUS_CHOICES, default='ACTIVE')
    specifications = models.TextField(null=True, blank=True)
    date_added = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} - {self.serial_number}"

class Contract(models.Model):
    CONTRACT_TYPE_CHOICES = (
        ('AMC', 'Annual Maintenance Contract'),
        ('CMC', 'Comprehensive Maintenance Contract'),
    )
    
    STATUS_CHOICES = (
        ('ACTIVE', 'Active'),
        ('EXPIRED', 'Expired'),
        ('CANCELLED', 'Cancelled'),
        ('PENDING', 'Pending'),
    )
    
    equipment = models.ForeignKey(Equipment, on_delete=models.CASCADE)
    vendor = models.ForeignKey(Vendor, on_delete=models.CASCADE)
    contract_type = models.CharField(max_length=3, choices=CONTRACT_TYPE_CHOICES)
    start_date = models.DateField()
    end_date = models.DateField()
    cost = models.DecimalField(max_digits=12, decimal_places=2)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    
    # AMC/CMC specific fields
    response_time = models.CharField(max_length=50, null=True, blank=True)  # e.g., "4 hours", "24 hours"
    coverage_hours = models.CharField(max_length=50, null=True, blank=True)  # e.g., "24/7", "Business Hours"
    service_frequency = models.CharField(max_length=100, null=True, blank=True)  # e.g., "Monthly", "Quarterly"
    last_service_date = models.DateField(null=True, blank=True)
    next_service_date = models.DateField(null=True, blank=True)
    
    # Performance tracking
    uptime_percentage = models.DecimalField(
        max_digits=5, 
        decimal_places=2, 
        default=100.00,
        validators=[MinValueValidator(Decimal('0.00')), MaxValueValidator(Decimal('100.00'))]
    )
    breakdown_count = models.IntegerField(default=0)
    
    # Contract details
    terms_and_conditions = models.TextField(null=True, blank=True)
    special_notes = models.TextField(null=True, blank=True)
    
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.contract_type} for {self.equipment.name} - {self.vendor.name}"
    
    class Meta:
        ordering = ['-created_at']
    
    @property
    def days_remaining(self):
        from datetime import date
        if self.end_date > date.today():
            return (self.end_date - date.today()).days
        return 0
    
    @property
    def is_expiring_soon(self):
        return 0 < self.days_remaining <= 30

class MaintenanceActivity(models.Model):
    ACTIVITY_TYPE_CHOICES = (
        ('PREVENTIVE', 'Preventive Maintenance'),
        ('CORRECTIVE', 'Corrective Maintenance'),
        ('INSTALLATION', 'Installation'),
        ('INSPECTION', 'Inspection'),
        ('REPAIR', 'Repair'),
        ('UPGRADE', 'Upgrade'),
    )
    
    STATUS_CHOICES = (
        ('SCHEDULED', 'Scheduled'),
        ('IN_PROGRESS', 'In Progress'),
        ('COMPLETED', 'Completed'),
        ('CANCELLED', 'Cancelled'),
        ('OVERDUE', 'Overdue'),
    )
    
    contract = models.ForeignKey(Contract, on_delete=models.CASCADE, related_name='maintenance_activities')
    activity_type = models.CharField(max_length=20, choices=ACTIVITY_TYPE_CHOICES)
    description = models.TextField()
    scheduled_date = models.DateField()
    completed_date = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='SCHEDULED')
    technician_name = models.CharField(max_length=100, null=True, blank=True)
    duration_hours = models.DecimalField(max_digits=4, decimal_places=2, null=True, blank=True)
    cost = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    notes = models.TextField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.activity_type} - {self.contract.equipment.name} on {self.scheduled_date}"