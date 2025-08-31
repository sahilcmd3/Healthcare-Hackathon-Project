from django.contrib import admin
from .models import Equipment, Contract, Vendor, MaintenanceActivity

@admin.register(Vendor)
class VendorAdmin(admin.ModelAdmin):
    list_display = ['name', 'contact_person', 'email', 'rating', 'is_active', 'created_at']
    list_filter = ['is_active', 'rating', 'created_at']
    search_fields = ['name', 'contact_person', 'email']
    readonly_fields = ['created_at', 'updated_at']

@admin.register(Equipment)
class EquipmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'equipment_id', 'manufacturer', 'serial_number', 'location', 'status', 'date_added']
    list_filter = ['status', 'manufacturer', 'department', 'date_added']
    search_fields = ['name', 'equipment_id', 'serial_number', 'manufacturer']
    readonly_fields = ['date_added', 'updated_at']

@admin.register(Contract)
class ContractAdmin(admin.ModelAdmin):
    list_display = ['equipment', 'vendor', 'contract_type', 'start_date', 'end_date', 'cost', 'status']
    list_filter = ['contract_type', 'status', 'start_date', 'end_date']
    search_fields = ['equipment__name', 'vendor__name']
    readonly_fields = ['created_at', 'updated_at', 'days_remaining', 'is_expiring_soon']
    date_hierarchy = 'start_date'

@admin.register(MaintenanceActivity)
class MaintenanceActivityAdmin(admin.ModelAdmin):
    list_display = ['contract', 'activity_type', 'scheduled_date', 'status', 'technician_name']
    list_filter = ['activity_type', 'status', 'scheduled_date']
    search_fields = ['contract__equipment__name', 'technician_name', 'description']
    readonly_fields = ['created_at', 'updated_at']
    date_hierarchy = 'scheduled_date'
