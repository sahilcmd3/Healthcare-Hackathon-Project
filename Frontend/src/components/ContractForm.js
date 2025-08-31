import React, { useState, useEffect } from 'react';
import { TextField, Button, MenuItem, FormControl, InputLabel, Select, Alert, Box } from '@mui/material';
import api from '../services/api';

function ContractForm({ onSave }) {
  const [equipmentList, setEquipmentList] = useState([]);
  const [vendorList, setVendorList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    equipment_id: '',
    vendor_id: '',
    contract_type: '',
    start_date: '',
    end_date: '',
    cost: ''
  });

  useEffect(() => {
    // Fetch equipment list from backend
    const fetchEquipment = async () => {
      try {
        const response = await api.get('/contracts/equipment/');
        // Handle paginated response
        const equipmentData = response.data.results || response.data;
        setEquipmentList(Array.isArray(equipmentData) ? equipmentData : []);
      } catch (error) {
        console.error('Error fetching equipment list:', error);
        // Fallback to mock data if API fails
        const mockEquipment = [
          { id: 1, name: 'MRI Machine' },
          { id: 2, name: 'CT Scanner' },
          { id: 3, name: 'X-Ray Machine' },
          { id: 4, name: 'Ultrasound Machine' }
        ];
        setEquipmentList(mockEquipment);
        setError('Could not load equipment list from server. Using demo data.');
      }
    };

    // Fetch vendor list from backend
    const fetchVendors = async () => {
      try {
        const response = await api.get('/contracts/vendors/');
        // Handle paginated response
        const vendorData = response.data.results || response.data;
        setVendorList(Array.isArray(vendorData) ? vendorData : []);
      } catch (error) {
        console.error('Error fetching vendor list:', error);
        // Fallback to mock data if API fails
        const mockVendors = [
          { id: 1, name: 'MedTech Services' },
          { id: 2, name: 'Healthcare Solutions Inc' },
          { id: 3, name: 'Medical Equipment Support' },
          { id: 4, name: 'TechCare Maintenance' }
        ];
        setVendorList(mockVendors);
        setError('Could not load vendor list from server. Using demo data.');
      }
    };

    fetchEquipment();
    fetchVendors();
  }, []);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear messages when user starts typing
    setError(null);
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      const response = await api.post('/contracts/', formData);
      if (onSave) {
        onSave(response.data);
      }
      setFormData({
        equipment_id: '',
        vendor_id: '',
        contract_type: '',
        start_date: '',
        end_date: '',
        cost: ''
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000); // Clear success message after 3 seconds
    } catch (error) {
      console.error('Error saving contract:', error);
      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;
        if (status === 400) {
          setError(`Validation error: ${JSON.stringify(data)}`);
        } else if (status === 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(`Error ${status}: ${data.detail || 'Failed to save contract'}`);
        }
      } else if (error.request) {
        // Request was made but no response received
        setError('No response from server. Please check if the backend server is running.');
      } else {
        // Something else happened
        setError('Failed to save contract. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>Contract saved successfully!</Alert>}
      
      <form onSubmit={handleSubmit}>
        <FormControl fullWidth margin="normal">
          <InputLabel id="equipment-label">Equipment</InputLabel>
          <Select
            labelId="equipment-label"
            id="equipment_id"
            name="equipment_id"
            value={formData.equipment_id}
            onChange={handleChange}
            label="Equipment"
            required
          >
            {equipmentList.map((equipment) => (
              <MenuItem key={equipment.id} value={equipment.id}>
                {equipment.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth margin="normal">
          <InputLabel id="vendor-label">Vendor</InputLabel>
          <Select
            labelId="vendor-label"
            id="vendor_id"
            name="vendor_id"
            value={formData.vendor_id}
            onChange={handleChange}
            label="Vendor"
            required
          >
            {vendorList.map((vendor) => (
              <MenuItem key={vendor.id} value={vendor.id}>
                {vendor.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        
        <FormControl fullWidth margin="normal">
          <InputLabel id="contract-type-label">Contract Type</InputLabel>
          <Select
            labelId="contract-type-label"
            id="contract_type"
            name="contract_type"
            value={formData.contract_type}
            onChange={handleChange}
            label="Contract Type"
            required
          >
            <MenuItem value="AMC">AMC</MenuItem>
            <MenuItem value="CMC">CMC</MenuItem>
          </Select>
        </FormControl>
        
        <TextField
          fullWidth
          margin="normal"
          id="start_date"
          name="start_date"
          label="Start Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={formData.start_date}
          onChange={handleChange}
          required
        />
        
        <TextField
          fullWidth
          margin="normal"
          id="end_date"
          name="end_date"
          label="End Date"
          type="date"
          InputLabelProps={{ shrink: true }}
          value={formData.end_date}
          onChange={handleChange}
          required
        />
        
        <TextField
          fullWidth
          margin="normal"
          id="cost"
          name="cost"
          label="Cost"
          type="number"
          value={formData.cost}
          onChange={handleChange}
          required
        />
        
        <Button 
          type="submit" 
          variant="contained" 
          color="primary"
          disabled={loading}
          sx={{ mt: 2 }}
        >
          {loading ? 'Saving...' : 'Save Contract'}
        </Button>
      </form>
    </Box>
  );
}

export default ContractForm;