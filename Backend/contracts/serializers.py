from rest_framework import serializers
from .models import Equipment, Contract, Vendor, MaintenanceActivity

class VendorSerializer(serializers.ModelSerializer):
    class Meta:
        model = Vendor
        fields = [
            'id', 'name', 'contact_person', 'email', 'phone', 'address',
            'rating', 'certification', 'years_in_business', 'services_offered',
            'is_active', 'created_at', 'updated_at'
        ]

class EquipmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Equipment
        fields = [
            'id', 'equipment_id', 'name', 'model', 'manufacturer', 'serial_number',
            'location', 'department', 'purchase_date', 'warranty_expiry', 'cost',
            'status', 'specifications', 'date_added', 'updated_at'
        ]

class MaintenanceActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = MaintenanceActivity
        fields = [
            'id', 'activity_type', 'description', 'scheduled_date', 'completed_date',
            'status', 'technician_name', 'duration_hours', 'cost', 'notes',
            'created_at', 'updated_at'
        ]

class ContractSerializer(serializers.ModelSerializer):
    equipment = EquipmentSerializer(read_only=True)
    vendor = VendorSerializer(read_only=True)
    maintenance_activities = MaintenanceActivitySerializer(many=True, read_only=True)
    
    equipment_id = serializers.PrimaryKeyRelatedField(
        queryset=Equipment.objects.all(),
        source='equipment',
        write_only=True
    )
    vendor_id = serializers.PrimaryKeyRelatedField(
        queryset=Vendor.objects.all(),
        source='vendor',
        write_only=True
    )
    
    days_remaining = serializers.ReadOnlyField()
    is_expiring_soon = serializers.ReadOnlyField()

    class Meta:
        model = Contract
        fields = [
            'id', 'equipment', 'vendor', 'equipment_id', 'vendor_id',
            'contract_type', 'start_date', 'end_date', 'cost', 'status',
            'response_time', 'coverage_hours', 'service_frequency',
            'last_service_date', 'next_service_date', 'uptime_percentage',
            'breakdown_count', 'terms_and_conditions', 'special_notes',
            'created_by', 'created_at', 'updated_at', 'maintenance_activities',
            'days_remaining', 'is_expiring_soon'
        ]

class ContractCreateSerializer(serializers.ModelSerializer):
    equipment_id = serializers.PrimaryKeyRelatedField(
        queryset=Equipment.objects.all(),
        source='equipment',
        write_only=True
    )
    vendor_id = serializers.PrimaryKeyRelatedField(
        queryset=Vendor.objects.all(),
        source='vendor',
        write_only=True
    )
    
    class Meta:
        model = Contract
        fields = [
            'equipment_id', 'vendor_id', 'contract_type', 'start_date', 'end_date',
            'cost', 'response_time', 'coverage_hours', 'service_frequency',
            'terms_and_conditions', 'special_notes'
        ]