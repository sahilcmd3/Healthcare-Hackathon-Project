from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from contracts.models import Vendor, Equipment, Contract, MaintenanceActivity
from datetime import date, timedelta
from decimal import Decimal
import random

class Command(BaseCommand):
    help = 'Populate database with sample healthcare data'

    def handle(self, *args, **options):
        self.stdout.write(self.style.SUCCESS('Starting to populate database...'))
        
        # Create superuser if doesn't exist
        if not User.objects.filter(username='admin').exists():
            User.objects.create_superuser('admin', 'admin@example.com', 'admin123')
            self.stdout.write(self.style.SUCCESS('Created admin user'))
        
        # Create vendors
        vendors_data = [
            {
                'name': 'Siemens Healthineers',
                'contact_person': 'John Smith',
                'email': 'contact@siemens-healthineers.com',
                'phone': '+1-555-0101',
                'address': '40 Liberty Boulevard, Malvern, PA 19355',
                'rating': Decimal('4.8'),
                'certification': 'ISO 13485, FDA 510(k)',
                'years_in_business': 25,
                'services_offered': 'MRI, CT, X-Ray maintenance and support'
            },
            {
                'name': 'GE Healthcare',
                'contact_person': 'Sarah Johnson',
                'email': 'support@gehealthcare.com',
                'phone': '+1-555-0102',
                'address': '3000 N Grandview Blvd, Waukesha, WI 53188',
                'rating': Decimal('4.6'),
                'certification': 'ISO 9001, CE Mark',
                'years_in_business': 30,
                'services_offered': 'CT Scanner, MRI, Ultrasound services'
            },
            {
                'name': 'Philips Healthcare',
                'contact_person': 'Michael Brown',
                'email': 'service@philips.com',
                'phone': '+1-555-0103',
                'address': '3000 Minuteman Road, Andover, MA 01810',
                'rating': Decimal('4.5'),
                'certification': 'ISO 14971, IEC 62304',
                'years_in_business': 20,
                'services_offered': 'X-Ray, MRI, Patient Monitoring'
            },
            {
                'name': 'Mindray Medical',
                'contact_person': 'Lisa Chen',
                'email': 'support@mindray.com',
                'phone': '+1-555-0104',
                'address': '800 MacArthur Blvd, Mahwah, NJ 07430',
                'rating': Decimal('4.3'),
                'certification': 'FDA 510(k), CE Mark',
                'years_in_business': 15,
                'services_offered': 'Ultrasound, Patient Monitoring, Anesthesia'
            },
            {
                'name': 'Canon Medical Systems',
                'contact_person': 'Robert Wilson',
                'email': 'service@us.medical.canon',
                'phone': '+1-555-0105',
                'address': '2718 Regal Road, Plano, TX 75075',
                'rating': Decimal('4.4'),
                'certification': 'ISO 13485, JIS T 14155',
                'years_in_business': 18,
                'services_offered': 'CT, MRI, Ultrasound maintenance'
            }
        ]
        
        vendors = []
        for vendor_data in vendors_data:
            vendor, created = Vendor.objects.get_or_create(
                name=vendor_data['name'],
                defaults=vendor_data
            )
            vendors.append(vendor)
            if created:
                self.stdout.write(f'Created vendor: {vendor.name}')
        
        # Create equipment
        equipment_data = [
            {
                'equipment_id': 'MRI-001',
                'name': 'MRI Scanner - Siemens MAGNETOM Vida',
                'model': 'MAGNETOM Vida',
                'manufacturer': 'Siemens',
                'serial_number': 'SIE-MRI-2023-001',
                'location': 'Radiology Department - Room 101',
                'department': 'Radiology',
                'purchase_date': date(2023, 1, 15),
                'warranty_expiry': date(2025, 1, 15),
                'cost': Decimal('2500000'),
                'status': 'ACTIVE'
            },
            {
                'equipment_id': 'CT-001',
                'name': 'CT Scanner - GE Revolution CT',
                'model': 'Revolution CT',
                'manufacturer': 'GE Healthcare',
                'serial_number': 'GE-CT-2023-002',
                'location': 'Radiology Department - Room 102',
                'department': 'Radiology',
                'purchase_date': date(2023, 3, 10),
                'warranty_expiry': date(2025, 3, 10),
                'cost': Decimal('1800000'),
                'status': 'ACTIVE'
            },
            {
                'equipment_id': 'XR-001',
                'name': 'X-Ray Machine - Philips DigitalDiagnost',
                'model': 'DigitalDiagnost C90',
                'manufacturer': 'Philips',
                'serial_number': 'PHI-XR-2023-003',
                'location': 'Emergency Department',
                'department': 'Emergency',
                'purchase_date': date(2023, 5, 20),
                'warranty_expiry': date(2025, 5, 20),
                'cost': Decimal('450000'),
                'status': 'ACTIVE'
            },
            {
                'equipment_id': 'US-001',
                'name': 'Ultrasound - Mindray DC-80',
                'model': 'DC-80',
                'manufacturer': 'Mindray',
                'serial_number': 'MIN-US-2023-004',
                'location': 'OB/GYN Department',
                'department': 'OB/GYN',
                'purchase_date': date(2023, 7, 1),
                'warranty_expiry': date(2025, 7, 1),
                'cost': Decimal('120000'),
                'status': 'ACTIVE'
            },
            {
                'equipment_id': 'CT-002',
                'name': 'CT Scanner - Canon Aquilion ONE',
                'model': 'Aquilion ONE GENESIS Edition',
                'manufacturer': 'Canon',
                'serial_number': 'CAN-CT-2023-005',
                'location': 'Radiology Department - Room 103',
                'department': 'Radiology',
                'purchase_date': date(2023, 8, 15),
                'warranty_expiry': date(2025, 8, 15),
                'cost': Decimal('2200000'),
                'status': 'ACTIVE'
            },
            {
                'equipment_id': 'MRI-002',
                'name': 'MRI Scanner - Philips Ingenia',
                'model': 'Ingenia 3.0T',
                'manufacturer': 'Philips',
                'serial_number': 'PHI-MRI-2023-006',
                'location': 'Radiology Department - Room 104',
                'department': 'Radiology',
                'purchase_date': date(2023, 9, 10),
                'warranty_expiry': date(2025, 9, 10),
                'cost': Decimal('2800000'),
                'status': 'ACTIVE'
            }
        ]
        
        equipment_list = []
        for equip_data in equipment_data:
            equipment, created = Equipment.objects.get_or_create(
                equipment_id=equip_data['equipment_id'],
                defaults=equip_data
            )
            equipment_list.append(equipment)
            if created:
                self.stdout.write(f'Created equipment: {equipment.name}')
        
        # Create contracts
        contracts_data = [
            {
                'equipment': equipment_list[0],  # MRI Siemens
                'vendor': vendors[0],  # Siemens
                'contract_type': 'AMC',
                'start_date': date(2024, 1, 15),
                'end_date': date(2025, 1, 14),
                'cost': Decimal('150000'),
                'response_time': '4 hours',
                'coverage_hours': '24/7',
                'service_frequency': 'Monthly',
                'uptime_percentage': Decimal('99.2'),
                'breakdown_count': 1
            },
            {
                'equipment': equipment_list[1],  # CT GE
                'vendor': vendors[1],  # GE
                'contract_type': 'CMC',
                'start_date': date(2024, 3, 10),
                'end_date': date(2024, 12, 10),
                'cost': Decimal('85000'),
                'response_time': '4 hours',
                'coverage_hours': '24/7',
                'service_frequency': 'Quarterly',
                'uptime_percentage': Decimal('98.5'),
                'breakdown_count': 2
            },
            {
                'equipment': equipment_list[2],  # X-Ray Philips
                'vendor': vendors[2],  # Philips
                'contract_type': 'AMC',
                'start_date': date(2024, 6, 1),
                'end_date': date(2025, 5, 31),
                'cost': Decimal('45000'),
                'response_time': '8 hours',
                'coverage_hours': 'Business Hours',
                'service_frequency': 'Bi-monthly',
                'uptime_percentage': Decimal('99.8'),
                'breakdown_count': 0
            },
            {
                'equipment': equipment_list[3],  # Ultrasound Mindray
                'vendor': vendors[3],  # Mindray
                'contract_type': 'CMC',
                'start_date': date(2024, 7, 1),
                'end_date': date(2025, 1, 1),
                'cost': Decimal('25000'),
                'response_time': '8 hours',
                'coverage_hours': 'Business Hours',
                'service_frequency': 'Monthly',
                'uptime_percentage': Decimal('99.2'),
                'breakdown_count': 0
            },
            {
                'equipment': equipment_list[4],  # CT Canon
                'vendor': vendors[4],  # Canon
                'contract_type': 'AMC',
                'start_date': date(2024, 8, 15),
                'end_date': date(2025, 8, 14),
                'cost': Decimal('95000'),
                'response_time': '6 hours',
                'coverage_hours': '24/7',
                'service_frequency': 'Monthly',
                'uptime_percentage': Decimal('98.9'),
                'breakdown_count': 1
            }
        ]
        
        contracts = []
        for contract_data in contracts_data:
            contract, created = Contract.objects.get_or_create(
                equipment=contract_data['equipment'],
                vendor=contract_data['vendor'],
                contract_type=contract_data['contract_type'],
                defaults=contract_data
            )
            contracts.append(contract)
            if created:
                self.stdout.write(f'Created contract: {contract}')
        
        # Create maintenance activities
        maintenance_activities = [
            {
                'contract': contracts[0],
                'activity_type': 'PREVENTIVE',
                'description': 'Monthly maintenance check and calibration',
                'scheduled_date': date.today() + timedelta(days=15),
                'status': 'SCHEDULED'
            },
            {
                'contract': contracts[0],
                'activity_type': 'PREVENTIVE',
                'description': 'Quarterly deep maintenance',
                'scheduled_date': date.today() - timedelta(days=30),
                'completed_date': date.today() - timedelta(days=30),
                'status': 'COMPLETED',
                'technician_name': 'John Doe',
                'duration_hours': Decimal('4.5')
            },
            {
                'contract': contracts[1],
                'activity_type': 'PREVENTIVE',
                'description': 'Quarterly maintenance check',
                'scheduled_date': date.today() + timedelta(days=45),
                'status': 'SCHEDULED'
            },
            {
                'contract': contracts[1],
                'activity_type': 'CORRECTIVE',
                'description': 'Display calibration',
                'scheduled_date': date.today() - timedelta(days=10),
                'completed_date': date.today() - timedelta(days=10),
                'status': 'COMPLETED',
                'technician_name': 'Jane Smith',
                'duration_hours': Decimal('2.0')
            },
            {
                'contract': contracts[3],
                'activity_type': 'PREVENTIVE',
                'description': 'Probe inspection and cleaning',
                'scheduled_date': date.today() - timedelta(days=5),
                'completed_date': date.today() - timedelta(days=5),
                'status': 'COMPLETED',
                'technician_name': 'Mike Johnson',
                'duration_hours': Decimal('1.5')
            }
        ]
        
        for activity_data in maintenance_activities:
            activity, created = MaintenanceActivity.objects.get_or_create(
                contract=activity_data['contract'],
                activity_type=activity_data['activity_type'],
                scheduled_date=activity_data['scheduled_date'],
                defaults=activity_data
            )
            if created:
                self.stdout.write(f'Created maintenance activity: {activity}')
        
        self.stdout.write(
            self.style.SUCCESS('Successfully populated database with sample healthcare data!')
        )
        self.stdout.write('Admin credentials: username=admin, password=admin123')
