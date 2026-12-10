import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CheckRounded, CloseRounded, PersonAddAlt1Rounded } from '@mui/icons-material';
import { Client, ClientFormData } from '../types/client';

interface ClientFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (client: ClientFormData) => Promise<void> | void;
  initialData?: Client;
}

const makeDefaultFormData = (): ClientFormData => ({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  notes: '',
  lastInteraction: new Date().toISOString(),
  status: 'potential',
});

export const ClientForm: React.FC<ClientFormProps> = ({ open, onClose, onSubmit, initialData }) => {
  const [formData, setFormData] = useState<ClientFormData>(makeDefaultFormData);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (open) {
      setFormData(initialData ? {
        firstName: initialData.firstName || '',
        lastName: initialData.lastName || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        company: initialData.company || '',
        notes: initialData.notes || '',
        lastInteraction: initialData.lastInteraction || new Date().toISOString(),
        status: initialData.status || 'potential',
      } : makeDefaultFormData());
      setFormError('');
    }
  }, [initialData, open]);

  const updateField = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target;
    setFormData(previous => ({ ...previous, [name]: value }));
  };

  const updateStatus = (event: SelectChangeEvent<ClientFormData['status']>) => {
    setFormData(previous => ({ ...previous, status: event.target.value as ClientFormData['status'] }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await onSubmit(formData);
    } catch {
      setFormError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#FCFCFD' },
    '& .MuiInputLabel-root': { fontSize: 13 },
  };

  return (
    <Dialog open={open} onClose={submitting ? undefined : onClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: 3, overflow: 'hidden' } }}>
      <Box sx={{ px: 3, pt: 2.7, pb: 2, bgcolor: '#F8FAFF', borderBottom: '1px solid #EAECF0' }}>
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <Box sx={{ width: 42, height: 42, borderRadius: 2.3, bgcolor: '#E9EFFF', color: '#315FEA', display: 'grid', placeItems: 'center' }}><PersonAddAlt1Rounded /></Box>
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ color: '#182230', fontWeight: 800, fontSize: 18 }}>{initialData ? 'Edit client' : 'Add a client'}</Typography>
            <Typography sx={{ color: '#667085', fontSize: 11, mt: 0.3 }}>Keep your contact information and relationship status up to date.</Typography>
          </Box>
          <Button onClick={onClose} disabled={submitting} sx={{ minWidth: 0, color: '#667085' }}><CloseRounded /></Button>
        </Stack>
      </Box>
      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 3 }}>
          {formError && <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>}
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField required fullWidth label="First name" name="firstName" value={formData.firstName} onChange={updateField} autoFocus sx={fieldSx} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField required fullWidth label="Last name" name="lastName" value={formData.lastName} onChange={updateField} sx={fieldSx} />
            </Grid>
            <Grid item xs={12}>
              <TextField required fullWidth type="email" label="Email address" name="email" value={formData.email} onChange={updateField} sx={fieldSx} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Phone number" name="phone" value={formData.phone} onChange={updateField} sx={fieldSx} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Company" name="company" value={formData.company} onChange={updateField} sx={fieldSx} />
            </Grid>
            <Grid item xs={12}>
              <FormControl fullWidth sx={fieldSx}>
                <InputLabel id="client-status-label" children="Relationship status" />
                <Select labelId="client-status-label" label="Relationship status" value={formData.status} onChange={updateStatus}>
                  <MenuItem value="active">Active</MenuItem>
                  <MenuItem value="potential">Potential</MenuItem>
                  <MenuItem value="inactive">Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField fullWidth multiline minRows={3} label="Notes" name="notes" value={formData.notes} onChange={updateField} placeholder="Context, requirements, follow-up notes..." sx={fieldSx} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #EAECF0' }}>
          <Button onClick={onClose} disabled={submitting} sx={{ textTransform: 'none', color: '#667085', fontWeight: 650 }}>Cancel</Button>
          <Button type="submit" disabled={submitting} variant="contained" disableElevation startIcon={submitting ? <CircularProgress size={15} color="inherit" /> : <CheckRounded />} sx={{ textTransform: 'none', borderRadius: 2, bgcolor: '#315FEA', fontWeight: 700, px: 2.2 }}>
            {submitting ? 'Saving...' : initialData ? 'Save changes' : 'Create client'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};
