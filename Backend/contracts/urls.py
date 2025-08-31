from django.urls import path
from .views import (
    EquipmentListCreateView,
    EquipmentRetrieveUpdateDestroyView,
    VendorListCreateView,
    VendorRetrieveUpdateDestroyView,
    ContractListCreateView,
    ContractRetrieveUpdateDestroyView,
    AMCContractListView,
    CMCContractListView,
    MaintenanceActivityListCreateView,
    MaintenanceActivityRetrieveUpdateDestroyView,
    dashboard_stats,
    equipment_stats,
    vendor_stats,
    upcoming_maintenance
)

urlpatterns = [
    # Equipment endpoints
    path('equipment/', EquipmentListCreateView.as_view(), name='equipment-list-create'),
    path('equipment/<int:pk>/', EquipmentRetrieveUpdateDestroyView.as_view(), name='equipment-detail'),
    
    # Vendor endpoints
    path('vendors/', VendorListCreateView.as_view(), name='vendor-list-create'),
    path('vendors/<int:pk>/', VendorRetrieveUpdateDestroyView.as_view(), name='vendor-detail'),
    
    # Contract endpoints
    path('', ContractListCreateView.as_view(), name='contract-list-create'),
    path('<int:pk>/', ContractRetrieveUpdateDestroyView.as_view(), name='contract-detail'),
    path('amc/', AMCContractListView.as_view(), name='amc-contracts'),
    path('cmc/', CMCContractListView.as_view(), name='cmc-contracts'),
    
    # Maintenance activity endpoints
    path('maintenance/', MaintenanceActivityListCreateView.as_view(), name='maintenance-list-create'),
    path('maintenance/<int:pk>/', MaintenanceActivityRetrieveUpdateDestroyView.as_view(), name='maintenance-detail'),
    
    # Dashboard and analytics endpoints
    path('dashboard/stats/', dashboard_stats, name='dashboard-stats'),
    path('equipment/stats/', equipment_stats, name='equipment-stats'),
    path('vendors/stats/', vendor_stats, name='vendor-stats'),
    path('maintenance/upcoming/', upcoming_maintenance, name='upcoming-maintenance'),
]