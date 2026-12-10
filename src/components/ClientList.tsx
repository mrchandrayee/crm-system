import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  Snackbar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  DeleteOutlineRounded,
  EditOutlined,
  SearchRounded,
} from '@mui/icons-material';
import { Client } from '../types/client';
import { apiService } from '../services/api';

interface ClientListProps {
  onEditClient: (client: Client) => void;
}

const statusColor = (status: Client['status']): 'success' | 'error' | 'warning' => {
  if (status === 'active') return 'success';
  if (status === 'inactive') return 'error';
  return 'warning';
};

const displayDate = (value?: string) => {
  if (!value) return '—';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? '—'
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const getInitials = (client: Client) =>
  `${client.firstName?.[0] || ''}${client.lastName?.[0] || ''}`.toUpperCase() || 'C';

export const ClientList: React.FC<ClientListProps> = ({ onEditClient }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const loadClients = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiService.getClients();
      setClients(Array.isArray(data) ? data : []);
    } catch {
      setError('Unable to load clients from the CRM API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadClients();
    const handleUpdate = () => { void loadClients(); };
    window.addEventListener('client-updated', handleUpdate);
    return () => window.removeEventListener('client-updated', handleUpdate);
  }, []);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return clients;
    return clients.filter(client =>
      [client.firstName, client.lastName, client.email, client.phone, client.company, client.status]
        .some(value => String(value || '').toLowerCase().includes(query))
    );
  }, [clients, search]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this client record? This action cannot be undone.')) return;
    try {
      await apiService.deleteClient(id);
      setClients(previous => previous.filter(client => client.id !== id));
      setNotice('Client deleted successfully.');
      window.dispatchEvent(new Event('client-updated'));
    } catch {
      setError('Could not delete this client. Please retry.');
    }
  };

  return (
    <Box>
      <Box sx={{ px: 2.5, py: 2, display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography sx={{ fontWeight: 750, color: '#182230', fontSize: 14 }}>All clients</Typography>
          <Chip size="small" label={filteredClients.length} sx={{ height: 22, fontSize: 10, fontWeight: 750, bgcolor: '#EEF2FF', color: '#315FEA' }} />
        </Stack>
        <TextField
          size="small"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Filter this list..."
          InputProps={{ startAdornment: <InputAdornment position="start"><SearchRounded sx={{ fontSize: 18, color: '#98A2B3' }} /></InputAdornment> }}
          sx={{ width: { xs: '100%', sm: 225 }, '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#FAFBFD', fontSize: 12 } }}
        />
      </Box>
      {error && <Alert severity="warning" sx={{ mx: 2.5, mb: 2, borderRadius: 2 }} action={<Button size="small" color="inherit" onClick={() => void loadClients()}>Retry</Button>}>{error}</Alert>}
      {loading ? (
        <Box sx={{ py: 5, textAlign: 'center' }}><CircularProgress size={22} /><Typography sx={{ mt: 1, color: '#667085', fontSize: 12 }}>Loading clients...</Typography></Box>
      ) : filteredClients.length === 0 ? (
        <Box sx={{ py: 5, textAlign: 'center' }}>
          <Typography sx={{ color: '#667085', fontSize: 13 }}>{clients.length ? 'No clients match your search.' : 'No client records yet.'}</Typography>
        </Box>
      ) : (
        <TableContainer component={Paper} elevation={0} sx={{ borderRadius: 0 }}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: '#FAFBFD' }}>
                {['Client', 'Company', 'Contact', 'Status', 'Last interaction', ''].map(label => (
                  <TableCell key={label} sx={{ py: 1.4, color: '#667085', fontSize: 10, fontWeight: 750, textTransform: 'uppercase', letterSpacing: 0.6, borderColor: '#EEF0F4' }}>{label}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredClients.map(client => (
                <TableRow key={client.id} hover sx={{ '& td': { borderColor: '#F0F2F5' } }}>
                  <TableCell sx={{ py: 1.6 }}>
                    <Stack direction="row" spacing={1.2} alignItems="center">
                      <Box sx={{ height: 34, width: 34, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 2, bgcolor: '#EEF2FF', color: '#315FEA', fontSize: 10, fontWeight: 800 }}>{getInitials(client)}</Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography sx={{ color: '#182230', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>{client.firstName} {client.lastName}</Typography>
                        <Typography sx={{ color: '#98A2B3', fontSize: 10 }}>{client.email}</Typography>
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: 12 }}>{client.company || '—'}</TableCell>
                  <TableCell sx={{ color: '#475467', fontSize: 12 }}>{client.phone || '—'}</TableCell>
                  <TableCell><Chip size="small" color={statusColor(client.status)} label={client.status} sx={{ height: 23, textTransform: 'capitalize', fontSize: 10, fontWeight: 700 }} /></TableCell>
                  <TableCell sx={{ color: '#667085', fontSize: 11 }}>{displayDate(client.lastInteraction)}</TableCell>
                  <TableCell align="right">
                    <Stack direction="row" spacing={0.2} justifyContent="flex-end">
                      <Tooltip title="Edit client" children={<IconButton aria-label="Edit client" size="small" onClick={() => onEditClient(client)} sx={{ color: '#315FEA' }}><EditOutlined sx={{ fontSize: 17 }} /></IconButton>} />
                      <Tooltip title="Delete client" children={<IconButton aria-label="Delete client" size="small" onClick={() => void handleDelete(client.id)} sx={{ color: '#D6535A' }}><DeleteOutlineRounded sx={{ fontSize: 18 }} /></IconButton>} />
                    </Stack>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <Snackbar open={!!notice} autoHideDuration={3000} onClose={() => setNotice('')} message={notice} />
    </Box>
  );
};
