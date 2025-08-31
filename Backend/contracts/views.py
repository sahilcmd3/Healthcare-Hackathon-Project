from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from django.db.models import Count, Q, Avg, Sum
from datetime import date, timedelta
from .models import Equipment, Contract, Vendor, MaintenanceActivity
from .serializers import (
    EquipmentSerializer, 
    ContractSerializer, 
    ContractCreateSerializer,
    VendorSerializer,
    MaintenanceActivitySerializer
)

# Equipment Views
class EquipmentListCreateView(generics.ListCreateAPIView):
    queryset = Equipment.objects.all().order_by('name')
    serializer_class = EquipmentSerializer

class EquipmentRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Equipment.objects.all().order_by('name')
    serializer_class = EquipmentSerializer

# Vendor Views
class VendorListCreateView(generics.ListCreateAPIView):
    queryset = Vendor.objects.filter(is_active=True).order_by('name')
    serializer_class = VendorSerializer

class VendorRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Vendor.objects.all().order_by('name')
    serializer_class = VendorSerializer

# Contract Views
class ContractListCreateView(generics.ListCreateAPIView):
    queryset = Contract.objects.all().select_related('equipment', 'vendor').prefetch_related('maintenance_activities').order_by('-created_at')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return ContractCreateSerializer
        return ContractSerializer

class ContractRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Contract.objects.all().select_related('equipment', 'vendor').prefetch_related('maintenance_activities').order_by('-created_at')
    serializer_class = ContractSerializer

# AMC specific views
class AMCContractListView(generics.ListAPIView):
    serializer_class = ContractSerializer
    
    def get_queryset(self):
        return Contract.objects.filter(contract_type='AMC').select_related('equipment', 'vendor').prefetch_related('maintenance_activities').order_by('-created_at')

# CMC specific views
class CMCContractListView(generics.ListAPIView):
    serializer_class = ContractSerializer
    
    def get_queryset(self):
        return Contract.objects.filter(contract_type='CMC').select_related('equipment', 'vendor').prefetch_related('maintenance_activities').order_by('-created_at')

# Maintenance Activity Views
class MaintenanceActivityListCreateView(generics.ListCreateAPIView):
    queryset = MaintenanceActivity.objects.all().order_by('-created_at')
    serializer_class = MaintenanceActivitySerializer

class MaintenanceActivityRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = MaintenanceActivity.objects.all().order_by('-created_at')
    serializer_class = MaintenanceActivitySerializer

# Dashboard and Analytics Views
@api_view(['GET'])
def dashboard_stats(request):
    """
    Get dashboard statistics for the contracts overview
    """
    total_contracts = Contract.objects.count()
    active_contracts = Contract.objects.filter(status='ACTIVE').count()
    
    # Calculate expiring soon (within 30 days)
    thirty_days_from_now = date.today() + timedelta(days=30)
    expiring_soon = Contract.objects.filter(
        status='ACTIVE',
        end_date__lte=thirty_days_from_now,
        end_date__gte=date.today()
    ).count()
    
    total_value = Contract.objects.filter(status='ACTIVE').aggregate(Sum('cost'))['cost__sum'] or 0
    
    amc_contracts = Contract.objects.filter(contract_type='AMC').count()
    cmc_contracts = Contract.objects.filter(contract_type='CMC').count()
    
    # Recent contracts (last 30 days)
    recent_contracts = Contract.objects.filter(
        created_at__gte=date.today() - timedelta(days=30)
    ).select_related('equipment', 'vendor')[:5]
    
    recent_contracts_data = []
    for contract in recent_contracts:
        recent_contracts_data.append({
            'id': contract.id,
            'equipment': contract.equipment.name,
            'vendor': contract.vendor.name,
            'type': contract.contract_type,
            'value': float(contract.cost),
            'startDate': contract.start_date,
            'endDate': contract.end_date,
            'status': 'Expiring Soon' if contract.is_expiring_soon else 'Active',
            'daysLeft': contract.days_remaining
        })
    
    return Response({
        'total': total_contracts,
        'active': active_contracts,
        'expiringSoon': expiring_soon,
        'totalValue': float(total_value),
        'amcContracts': amc_contracts,
        'cmcContracts': cmc_contracts,
        'recentContracts': recent_contracts_data
    })

@api_view(['GET'])
def equipment_stats(request):
    """
    Get equipment statistics
    """
    total_equipment = Equipment.objects.count()
    active_equipment = Equipment.objects.filter(status='ACTIVE').count()
    maintenance_equipment = Equipment.objects.filter(status='MAINTENANCE').count()
    
    # Equipment by department
    by_department = Equipment.objects.values('department').annotate(
        count=Count('id')
    ).order_by('-count')
    
    # Equipment with contracts
    with_contracts = Equipment.objects.filter(contract__isnull=False).distinct().count()
    
    return Response({
        'total': total_equipment,
        'active': active_equipment,
        'maintenance': maintenance_equipment,
        'withContracts': with_contracts,
        'byDepartment': list(by_department)
    })

@api_view(['GET'])
def vendor_stats(request):
    """
    Get vendor statistics
    """
    total_vendors = Vendor.objects.filter(is_active=True).count()
    avg_rating = Vendor.objects.filter(is_active=True).aggregate(Avg('rating'))['rating__avg'] or 0
    
    # Vendors with active contracts
    with_contracts = Vendor.objects.filter(
        contract__status='ACTIVE',
        is_active=True
    ).distinct().count()
    
    # Top rated vendors
    top_vendors = Vendor.objects.filter(is_active=True).order_by('-rating')[:5]
    top_vendors_data = [
        {
            'id': vendor.id,
            'name': vendor.name,
            'rating': float(vendor.rating),
            'certification': vendor.certification
        }
        for vendor in top_vendors
    ]
    
    return Response({
        'total': total_vendors,
        'avgRating': round(float(avg_rating), 2),
        'withContracts': with_contracts,
        'topVendors': top_vendors_data
    })

@api_view(['GET'])
def upcoming_maintenance(request):
    """
    Get upcoming maintenance activities
    """
    upcoming = MaintenanceActivity.objects.filter(
        status__in=['SCHEDULED', 'IN_PROGRESS'],
        scheduled_date__gte=date.today()
    ).select_related('contract__equipment', 'contract__vendor').order_by('scheduled_date')[:10]
    
    activities_data = []
    for activity in upcoming:
        activities_data.append({
            'id': activity.id,
            'type': activity.activity_type,
            'description': activity.description,
            'scheduledDate': activity.scheduled_date,
            'equipment': activity.contract.equipment.name,
            'vendor': activity.contract.vendor.name,
            'status': activity.status
        })
    
    return Response(activities_data)