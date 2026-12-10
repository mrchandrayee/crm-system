import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  AppBar,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  useMediaQuery,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  IconButton,
  LinearProgress,
  Snackbar,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  AddRounded,
  DownloadRounded,
  UploadFileRounded,
  DataObjectRounded,
  TableViewRounded,
  ArrowDownwardRounded,
  ArrowUpwardRounded,
  AutorenewRounded,
  BusinessRounded,
  CalendarMonthRounded,
  CheckCircleRounded,
  CloseRounded,
  GroupsRounded,
  DashboardRounded,
  MenuRounded,
  PeopleAltRounded as PeopleNavigationRounded,
  RestartAltRounded,
  InsightsRounded,
  PeopleAltRounded,
  PersonAddAlt1Rounded,
  RefreshRounded,
  TrendingUpRounded,
  WarningAmberRounded,
} from '@mui/icons-material';
import { ClientList } from './components/ClientList';
import { ClientForm } from './components/ClientForm';
import { Client, ClientFormData } from './types/client';
import { apiService, resetDemoData } from './services/api';

type Notice = { message: string; type: 'success' | 'error' | 'info' };

const palette = {
  ink: '#182230',
  muted: '#667085',
  border: '#E7EAF0',
  canvas: '#F5F7FB',
  blue: '#315FEA',
  purple: '#8065E8',
  green: '#159A72',
  amber: '#D89024',
  red: '#D6535A',
};

const dateLabel = (value?: string) => {
  if (!value) return 'No interaction recorded';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
};

const initials = (client: Client) =>
  `${client.firstName?.[0] || ''}${client.lastName?.[0] || ''}`.toUpperCase() || 'CL';

const withinDays = (value: string | undefined, days: number) => {
  if (!value) return false;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  const age = Date.now() - date.getTime();
  return age >= 0 && age <= days * 24 * 60 * 60 * 1000;
};

function MetricCard({
  title,
  value,
  caption,
  icon,
  tone,
  progress,
}: {
  title: string;
  value: number;
  caption: string;
  icon: React.ReactNode;
  tone: string;
  progress?: number;
}) {
  return (
    <Card elevation={0} sx={{ height: '100%', border: `1px solid ${palette.border}`, borderRadius: 3, overflow: 'hidden' }}>
      <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
          <Typography sx={{ color: palette.muted, fontSize: 13, fontWeight: 650 }}>{title}</Typography>
          <Box sx={{ width: 39, height: 39, borderRadius: 2.3, bgcolor: `${tone}14`, color: tone, display: 'grid', placeItems: 'center' }}>{icon}</Box>
        </Stack>
        <Typography sx={{ mt: 1.4, color: palette.ink, fontSize: 31, lineHeight: 1.1, fontWeight: 780, letterSpacing: -1 }}>{value.toLocaleString()}</Typography>
        <Typography sx={{ mt: 0.9, color: palette.muted, fontSize: 12 }}>{caption}</Typography>
        {progress !== undefined && (
          <LinearProgress variant="determinate" value={Math.max(0, Math.min(100, progress))} sx={{ mt: 1.7, height: 5, borderRadius: 6, bgcolor: `${tone}18`, '& .MuiLinearProgress-bar': { bgcolor: tone, borderRadius: 6 } }} />
        )}
      </CardContent>
    </Card>
  );
}

function StatusPanel({ clients }: { clients: Client[] }) {
  const total = clients.length || 1;
  const values = [
    { label: 'Active', key: 'active', color: palette.green },
    { label: 'Potential', key: 'potential', color: palette.amber },
    { label: 'Inactive', key: 'inactive', color: palette.red },
  ];
  return (
    <Card elevation={0} sx={{ height: '100%', border: `1px solid ${palette.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 2.7 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Box>
            <Typography sx={{ fontWeight: 750, color: palette.ink }}>Client health</Typography>
            <Typography sx={{ color: palette.muted, fontSize: 12, mt: 0.4 }}>Portfolio by relationship status</Typography>
          </Box>
          <Chip size="small" label={`${clients.length} total`} sx={{ bgcolor: '#F1F4FF', color: palette.blue, fontWeight: 700 }} />
        </Stack>
        <Stack direction="row" spacing={0.55} sx={{ mt: 3, height: 12, borderRadius: 10, overflow: 'hidden', bgcolor: '#EFF1F5' }}>
          {values.map(item => {
            const count = clients.filter(c => c.status === item.key).length;
            return <Box key={item.key} sx={{ width: `${(count / total) * 100}%`, minWidth: count ? 5 : 0, bgcolor: item.color, transition: 'width .3s ease' }} />;
          })}
        </Stack>
        <Stack spacing={1.8} sx={{ mt: 2.5 }}>
          {values.map(item => {
            const count = clients.filter(c => c.status === item.key).length;
            const pct = clients.length ? Math.round((count / clients.length) * 100) : 0;
            return (
              <Box key={item.key}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: item.color }} />
                    <Typography sx={{ color: palette.ink, fontSize: 13, fontWeight: 600 }}>{item.label}</Typography>
                  </Stack>
                  <Typography sx={{ color: palette.muted, fontSize: 12, fontWeight: 700 }}>{count} <Box component="span" sx={{ fontWeight: 400 }}>({pct}%)</Box></Typography>
                </Stack>
                <LinearProgress variant="determinate" value={pct} sx={{ mt: 0.9, height: 6, borderRadius: 5, bgcolor: '#F0F2F5', '& .MuiLinearProgress-bar': { bgcolor: item.color, borderRadius: 5 } }} />
              </Box>
            );
          })}
        </Stack>
      </CardContent>
    </Card>
  );
}

function GrowthPanel({ clients }: { clients: Client[] }) {
  const months = useMemo(() => {
    const now = new Date();
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString(undefined, { month: 'short' }),
        year: date.getFullYear(),
        month: date.getMonth(),
      };
    });
  }, []);
  const values = months.map(month => clients.filter(client => {
    if (!client.createdAt) return false;
    const date = new Date(client.createdAt);
    return !Number.isNaN(date.getTime()) && date.getFullYear() === month.year && date.getMonth() === month.month;
  }).length);
  const max = Math.max(1, ...values);
  const current = values[values.length - 1] || 0;
  const previous = values[values.length - 2] || 0;
  return (
    <Card elevation={0} sx={{ height: '100%', border: `1px solid ${palette.border}`, borderRadius: 3 }}>
      <CardContent sx={{ p: 2.7 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box>
            <Typography sx={{ color: palette.ink, fontWeight: 750 }}>Client acquisition</Typography>
            <Typography sx={{ color: palette.muted, fontSize: 12, mt: 0.4 }}>New records created · last 6 months</Typography>
          </Box>
          <Box sx={{ p: 1, borderRadius: 2, bgcolor: '#EFF3FF', color: palette.blue }}><TrendingUpRounded fontSize="small" /></Box>
        </Stack>
        <Stack direction="row" alignItems="baseline" spacing={1} sx={{ mt: 2.3 }}>
          <Typography sx={{ fontSize: 29, fontWeight: 780, letterSpacing: -1, color: palette.ink }}>{current}</Typography>
          <Typography sx={{ color: palette.muted, fontSize: 12 }}>new this month</Typography>
          <Chip size="small" icon={current >= previous ? <ArrowUpwardRounded /> : <ArrowDownwardRounded />} label={previous ? `${Math.round(((current - previous) / previous) * 100)}% vs prev.` : 'No prior data'} sx={{ ml: 'auto', bgcolor: '#F1F4F8', color: palette.muted, '& .MuiChip-icon': { color: 'inherit' }, fontSize: 10 }} />
        </Stack>
        <Box sx={{ height: 132, display: 'flex', alignItems: 'flex-end', gap: 1.2, mt: 1.4, pb: 0.5 }}>
          {months.map((month, index) => {
            const h = Math.max(7, (values[index] / max) * 100);
            const active = index === months.length - 1;
            return (
              <Box key={month.key} sx={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 0.8 }}>
                <Typography sx={{ fontSize: 10, color: palette.muted, fontWeight: 650 }}>{values[index] || ''}</Typography>
                <Box sx={{ width: '100%', maxWidth: 34, height: `${h}%`, minHeight: 5, borderRadius: '7px 7px 3px 3px', bgcolor: active ? palette.blue : '#C9D5FA', transition: 'height .3s ease' }} />
                <Typography sx={{ fontSize: 10, color: active ? palette.blue : palette.muted, fontWeight: active ? 750 : 500 }}>{month.label}</Typography>
              </Box>
            );
          })}
        </Box>
        <Typography sx={{ mt: 0.5, color: palette.muted, fontSize: 10 }}>Based on client creation timestamps stored in the CRM.</Typography>
      </CardContent>
    </Card>
  );
}

function App() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | undefined>();
  const [notification, setNotification] = useState<Notice | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [activeView, setActiveView] = useState<'overview' | 'clients'>('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const importRef = useRef<HTMLInputElement>(null);

  const loadClients = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const data = await apiService.getClients();
      setClients(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError('Could not connect to the CRM API. Check the API URL and backend availability.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadClients();
    const refresh = () => { void loadClients(); };
    window.addEventListener('client-updated', refresh);
    return () => window.removeEventListener('client-updated', refresh);
  }, []);

  const stats = useMemo(() => ({
    total: clients.length,
    active: clients.filter(c => c.status === 'active').length,
    potential: clients.filter(c => c.status === 'potential').length,
    recent: clients.filter(c => withinDays(c.createdAt, 30)).length,
    touched: clients.filter(c => withinDays(c.lastInteraction, 30)).length,
    stale: clients.filter(c => !withinDays(c.lastInteraction, 30)).length,
  }), [clients]);

  const filteredClients = useMemo(() => clients.filter(client => {
    const q = search.trim().toLowerCase();
    const matches = !q || [
      client.firstName, client.lastName, client.email, client.phone, client.company, client.notes,
    ].some(value => String(value || '').toLowerCase().includes(q));
    return matches && (statusFilter === 'all' || client.status === statusFilter);
  }), [clients, search, statusFilter]);

  const openCreate = () => { setSelectedClient(undefined); setIsFormOpen(true); };
  const openEdit = (client: Client) => { setSelectedClient(client); setIsFormOpen(true); };
  const closeForm = () => { setIsFormOpen(false); setSelectedClient(undefined); };

  const handleCreate = async (data: ClientFormData) => {
    try {
      await apiService.createClient(data);
      setNotification({ message: 'Client added successfully.', type: 'success' });
      closeForm();
      await loadClients();
    } catch {
      setNotification({ message: 'Could not create the client. Check the API connection.', type: 'error' });
    }
  };

  const handleUpdate = async (data: ClientFormData) => {
    if (!selectedClient) return;
    try {
      await apiService.updateClient(selectedClient.id, data);
      setNotification({ message: 'Client details updated.', type: 'success' });
      closeForm();
      await loadClients();
    } catch {
      setNotification({ message: 'Could not update the client. Check the API connection.', type: 'error' });
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this client record? This action cannot be undone.');
    if (!confirmed) return;
    try {
      await apiService.deleteClient(id);
      setNotification({ message: 'Client deleted.', type: 'success' });
      await loadClients();
    } catch {
      setNotification({ message: 'Could not delete the client.', type: 'error' });
    }
  };

  const newThisMonth = clients.filter(client => {
    if (!client.createdAt) return false;
    const date = new Date(client.createdAt);
    const now = new Date();
    return date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth();
  }).length;

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const exportJson = async () => {
    const data = await apiService.exportAll();
    downloadFile('orbit-crm-backup.json', JSON.stringify({ exportedAt: new Date().toISOString(), clients: data }, null, 2), 'application/json');
    setNotification({ message: 'JSON backup downloaded.', type: 'success' });
  };

  const csvCell = (value: unknown) => '"' + String(value ?? '').replace(/"/g, '""') + '"';
  const exportExcel = async () => {
    const data = await apiService.exportAll();
    const columns: (keyof Client)[] = ['id','firstName','lastName','email','phone','company','status','notes','lastInteraction','createdAt','updatedAt'];
    const csv = [columns.join(','), ...data.map(client => columns.map(key => csvCell(client[key])).join(','))].join('\r\n');
    downloadFile('orbit-crm-clients-excel.csv', '\\uFEFF' + csv, 'text/csv;charset=utf-8');
    setNotification({ message: 'Excel-compatible client sheet downloaded.', type: 'success' });
  };

  const parseCsv = (source: string): string[][] => {
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = '';
    let quoted = false;
    for (let i = 0; i < source.length; i += 1) {
      const char = source[i];
      if (char === '"' && quoted && source[i + 1] === '"') { cell += '"'; i += 1; }
      else if (char === '"') quoted = !quoted;
      else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
      else if ((char === '\\n' || char === '\\r') && !quoted) {
        if (char === '\\r' && source[i + 1] === '\\n') i += 1;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += char;
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  };

  const importFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      let imported: Client[];
      if (file.name.toLowerCase().endsWith('.json')) {
        const parsed = JSON.parse(raw);
        imported = Array.isArray(parsed) ? parsed : parsed.clients;
      } else {
        const rows = parseCsv(raw.replace(/^\\uFEFF/, ''));
        const headers = (rows.shift() || []).map(value => value.trim());
        imported = rows.filter(row => row.some(Boolean)).map((row, index) => {
          const item: Record<string, string> = {};
          headers.forEach((header, column) => { item[header] = row[column] || ''; });
          const now = new Date().toISOString();
          return {
            id: item.id || `import-${Date.now()}-${index}`,
            firstName: item.firstName || '',
            lastName: item.lastName || '',
            email: item.email || '',
            phone: item.phone || '',
            company: item.company || '',
            status: (['active','inactive','potential'].includes(item.status) ? item.status : 'potential') as Client['status'],
            notes: item.notes || '',
            lastInteraction: item.lastInteraction || now,
            createdAt: item.createdAt || now,
            updatedAt: item.updatedAt || now,
          };
        });
      }
      if (!Array.isArray(imported) || imported.some(client => !client.firstName || !client.email)) {
        throw new Error('Invalid file. Each client must include firstName and email.');
      }
      await apiService.replaceAll(imported);
      await loadClients();
      setNotification({ message: `Imported ${imported.length} client records into this browser.`, type: 'success' });
    } catch (error) {
      setNotification({ message: error instanceof Error ? error.message : 'Could not import this file.', type: 'error' });
    } finally {
      event.target.value = '';
    }
  };

  const drawerWidth = 250;
  const navItems = [
    { id: 'overview' as const, label: 'Overview', icon: <DashboardRounded /> },
    { id: 'clients' as const, label: 'Clients', icon: <PeopleNavigationRounded /> },
  ];
  const navigateTo = (view: 'overview' | 'clients') => {
    setActiveView(view);
    setMobileNavOpen(false);
    if (view === 'clients') {
      window.setTimeout(() => document.getElementById('client-directory')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const handleResetDemo = async () => {
    if (!apiService.isDemoMode) return;
    if (!window.confirm('Reset this browser\'s demo workspace to the original sample clients? Your locally edited demo records will be replaced.')) return;
    try {
      await resetDemoData();
      await loadClients();
      setNotification({ message: 'Demo workspace has been reset to sample data.', type: 'success' });
    } catch {
      setNotification({ message: 'Could not reset demo data in this browser.', type: 'error' });
    }
  };

  const sidebar = (
    <Box sx={{ width: drawerWidth, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#101828', color: '#FFFFFF' }}>
      <Stack direction="row" spacing={1.4} alignItems="center" sx={{ px: 2.5, py: 2.5, minHeight: 76 }}>
        <Box sx={{ width: 38, height: 38, borderRadius: 2.2, bgcolor: '#315FEA', display: 'grid', placeItems: 'center', color: 'white' }}><GroupsRounded /></Box>
        <Box>
          <Typography sx={{ color: '#FFFFFF', fontWeight: 800, fontSize: 16, letterSpacing: -0.4 }}>Orbit CRM</Typography>
          <Typography sx={{ color: '#98A2B3', fontSize: 10, mt: 0.2 }}>CLIENT WORKSPACE</Typography>
        </Box>
      </Stack>
      <Divider sx={{ borderColor: 'rgba(255,255,255,.09)' }} />
      <Box sx={{ px: 2.2, pt: 2.6, pb: 0.8 }}>
        <Typography sx={{ color: '#667085', fontSize: 10, fontWeight: 800, letterSpacing: 1.1 }}>WORKSPACE</Typography>
      </Box>
      <List sx={{ px: 1.3, py: 0.5 }}>
        {navItems.map(item => (
          <ListItemButton key={item.id} selected={activeView === item.id} onClick={() => navigateTo(item.id)} sx={{
            borderRadius: 2, mb: 0.5, minHeight: 44, color: activeView === item.id ? '#FFFFFF' : '#B8C1D1',
            '& .MuiListItemIcon-root': { color: 'inherit', minWidth: 36 },
            '&.Mui-selected': { bgcolor: 'rgba(75,112,242,.22)', color: '#FFFFFF' },
            '&.Mui-selected:hover': { bgcolor: 'rgba(75,112,242,.3)' },
            '&:hover': { bgcolor: 'rgba(255,255,255,.06)' },
          }}>
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 13, fontWeight: activeView === item.id ? 750 : 550 }} />
            {item.id === 'clients' && <Chip size="small" label={clients.length} sx={{ height: 21, bgcolor: 'rgba(255,255,255,.09)', color: '#D0D5DD', fontSize: 10, fontWeight: 700 }} />}
          </ListItemButton>
        ))}
      </List>
      <Box sx={{ mt: 'auto', p: 2 }}>
        <Box sx={{ p: 1.7, borderRadius: 2.5, bgcolor: 'rgba(255,255,255,.055)', border: '1px solid rgba(255,255,255,.08)' }}>
          <Stack direction="row" alignItems="center" spacing={1}>
            <Avatar sx={{ width: 30, height: 30, bgcolor: '#344D9A', fontSize: 11, fontWeight: 800 }}>OR</Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Typography sx={{ color: '#F2F4F7', fontSize: 11, fontWeight: 750 }}>Workspace owner</Typography>
              <Typography sx={{ color: '#98A2B3', fontSize: 10 }}>Local browser profile</Typography>
            </Box>
          </Stack>
          <Chip size="small" label={apiService.isDemoMode ? 'DEMO MODE' : 'API CONNECTED'} sx={{ mt: 1.5, bgcolor: apiService.isDemoMode ? 'rgba(242,180,75,.14)' : 'rgba(18,183,106,.14)', color: apiService.isDemoMode ? '#F6C978' : '#6CE9A6', fontWeight: 800, fontSize: 9, letterSpacing: .6 }} />
        </Box>
        <Typography sx={{ color: '#667085', fontSize: 10, mt: 1.8, px: .3 }}>Orbit CRM · v0.1.0</Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: palette.canvas, color: palette.ink, display: 'flex' }}>
      {isDesktop ? (
        <Box sx={{ width: drawerWidth, flexShrink: 0, position: 'fixed', inset: '0 auto 0 0', zIndex: 1200 }}>{sidebar}</Box>
      ) : (
        <Drawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} PaperProps={{ sx: { bgcolor: '#101828', border: 0 } }}>{sidebar}</Drawer>
      )}
      <Box sx={{ minWidth: 0, flex: 1, ml: { xs: 0, md: `${drawerWidth}px` } }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: '#FFFFFF', color: palette.ink, borderBottom: `1px solid ${palette.border}` }}>
        <Toolbar sx={{ minHeight: '72px !important', px: { xs: 2, md: 3 } }}>
          {!isDesktop && <IconButton aria-label="Open navigation" onClick={() => setMobileNavOpen(true)} sx={{ mr: 1, border: `1px solid ${palette.border}`, borderRadius: 2 }}><MenuRounded /></IconButton>}
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 800, fontSize: 15, letterSpacing: -0.3 }}>{activeView === 'overview' ? 'Overview' : 'Clients'}</Typography>
            <Typography sx={{ fontSize: 11, color: palette.muted, mt: 0.2 }}>Client relationship workspace</Typography>
          </Box>
          {apiService.isDemoMode && (
            <>
              <input ref={importRef} hidden type="file" accept=".json,.csv,application/json,text/csv" onChange={importFile} />
              <Tooltip title="Import JSON backup or Excel CSV" children={<IconButton aria-label="Import JSON backup or Excel CSV" onClick={() => importRef.current?.click()} sx={{ mr: 0.5, border: `1px solid ${palette.border}`, borderRadius: 2 }}><UploadFileRounded /></IconButton>} />
              <Tooltip title="Download JSON backup" children={<IconButton aria-label="Download JSON backup" onClick={() => void exportJson()} sx={{ mr: 0.5, border: `1px solid ${palette.border}`, borderRadius: 2 }}><DataObjectRounded /></IconButton>} />
              <Tooltip title="Export Excel-compatible CSV" children={<IconButton aria-label="Export Excel-compatible CSV" onClick={() => void exportExcel()} sx={{ mr: 1, border: `1px solid ${palette.border}`, borderRadius: 2 }}><TableViewRounded /></IconButton>} />
            </>
          )}
          <Tooltip title="Refresh dashboard" children={<IconButton aria-label="Refresh dashboard" onClick={() => void loadClients()} sx={{ mr: 1, border: `1px solid ${palette.border}`, borderRadius: 2 }}><RefreshRounded /></IconButton>} />
          <Button variant="contained" disableElevation startIcon={<AddRounded />} onClick={openCreate} sx={{ borderRadius: 2.3, textTransform: 'none', fontWeight: 700, bgcolor: palette.blue, px: 2.2, py: 1.1, '&:hover': { bgcolor: '#244DD0' } }}>Add client</Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: { xs: 2.5, md: 3.5 }, px: { xs: 2, md: 3.5 } }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
          <Box>
            <Typography sx={{ fontSize: { xs: 25, md: 30 }, fontWeight: 800, letterSpacing: -1, color: palette.ink }}>Overview</Typography>
            <Typography sx={{ color: palette.muted, fontSize: 13, mt: 0.5 }}>Your client relationships, activity and growth at a glance.</Typography>
          </Box>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ color: palette.muted, fontSize: 12, bgcolor: 'white', px: 1.5, py: 1, border: `1px solid ${palette.border}`, borderRadius: 2 }}>
            <CalendarMonthRounded sx={{ fontSize: 17 }} />
            {new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
          </Stack>
        </Stack>

        {loadError && <Alert severity="warning" action={<Button color="inherit" size="small" onClick={() => void loadClients()}>Retry</Button>} sx={{ mb: 2, borderRadius: 2 }}>{loadError}</Alert>}

        {activeView === 'overview' && <Grid container spacing={2}>
          <Grid item xs={12} sm={6} lg={3}>
            <MetricCard title="Total clients" value={stats.total} caption="All client records in your workspace" icon={<PeopleAltRounded />} tone={palette.blue} progress={100} />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <MetricCard title="Active clients" value={stats.active} caption={`${stats.total ? Math.round(stats.active / stats.total * 100) : 0}% of your client base`} icon={<CheckCircleRounded />} tone={palette.green} progress={stats.total ? stats.active / stats.total * 100 : 0} />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <MetricCard title="Potential clients" value={stats.potential} caption="Opportunities to nurture and convert" icon={<InsightsRounded />} tone={palette.amber} progress={stats.total ? stats.potential / stats.total * 100 : 0} />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <MetricCard title="Added this month" value={newThisMonth} caption={`${stats.recent} added in the last 30 days`} icon={<PersonAddAlt1Rounded />} tone={palette.purple} progress={stats.total ? stats.recent / stats.total * 100 : 0} />
          </Grid>

          <Grid item xs={12} lg={5}>
            <StatusPanel clients={clients} />
          </Grid>
          <Grid item xs={12} lg={7}>
            <GrowthPanel clients={clients} />
          </Grid>

          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ border: `1px solid ${palette.border}`, borderRadius: 3 }}>
              <CardContent sx={{ p: 2.4 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ p: 0.9, borderRadius: 2, bgcolor: '#EAF8F2', color: palette.green }}><AutorenewRounded fontSize="small" /></Box>
                  <Typography sx={{ fontWeight: 750, fontSize: 13 }}>Recent engagement</Typography>
                </Stack>
                <Typography sx={{ fontSize: 27, fontWeight: 780, mt: 1.6 }}>{stats.touched}</Typography>
                <Typography sx={{ color: palette.muted, fontSize: 11 }}>Clients interacted with in the last 30 days</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ border: `1px solid ${palette.border}`, borderRadius: 3 }}>
              <CardContent sx={{ p: 2.4 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ p: 0.9, borderRadius: 2, bgcolor: '#FFF5E8', color: palette.amber }}><WarningAmberRounded fontSize="small" /></Box>
                  <Typography sx={{ fontWeight: 750, fontSize: 13 }}>Needs attention</Typography>
                </Stack>
                <Typography sx={{ fontSize: 27, fontWeight: 780, mt: 1.6 }}>{stats.stale}</Typography>
                <Typography sx={{ color: palette.muted, fontSize: 11 }}>No interaction recorded in the last 30 days</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={4}>
            <Card elevation={0} sx={{ border: `1px solid ${palette.border}`, borderRadius: 3 }}>
              <CardContent sx={{ p: 2.4 }}>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Box sx={{ p: 0.9, borderRadius: 2, bgcolor: '#EFF1FF', color: palette.purple }}><BusinessRounded fontSize="small" /></Box>
                  <Typography sx={{ fontWeight: 750, fontSize: 13 }}>Companies represented</Typography>
                </Stack>
                <Typography sx={{ fontSize: 27, fontWeight: 780, mt: 1.6 }}>{new Set(clients.map(c => c.company?.trim().toLowerCase()).filter(Boolean)).size}</Typography>
                <Typography sx={{ color: palette.muted, fontSize: 11 }}>Unique company names across your contacts</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>}

        <Card id="client-directory" elevation={0} sx={{ mt: activeView === 'overview' ? 2.5 : 0, border: `1px solid ${palette.border}`, borderRadius: 3, overflow: 'hidden' }}>
          <Box sx={{ p: { xs: 2, md: 2.7 } }}>
            <Stack direction={{ xs: 'column', md: 'row' }} alignItems={{ xs: 'stretch', md: 'center' }} justifyContent="space-between" spacing={1.8}>
              <Box>
                <Typography sx={{ color: palette.ink, fontWeight: 780, fontSize: 17 }}>{activeView === 'clients' ? 'All clients' : 'Client directory'}</Typography>
                <Typography sx={{ color: palette.muted, fontSize: 12, mt: 0.4 }}>Search, filter and manage your customer relationships.</Typography>
              </Box>
              <Typography sx={{ fontSize: 12, color: palette.muted }}>Live client records</Typography>
            </Stack>
          </Box>
          <Divider sx={{ borderColor: palette.border }} />
          {loading ? (
            <Box sx={{ py: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1.5, color: palette.muted }}><CircularProgress size={20} /> <Typography sx={{ fontSize: 13 }}>Loading client records...</Typography></Box>
          ) : filteredClients.length === 0 ? (
            <Box sx={{ py: 7, px: 2, textAlign: 'center' }}>
              <Avatar sx={{ width: 48, height: 48, mx: 'auto', mb: 1.5, bgcolor: '#EEF2FF', color: palette.blue }}><GroupsRounded /></Avatar>
              <Typography sx={{ fontWeight: 750, color: palette.ink }}>{clients.length ? 'No matching clients' : 'Your client workspace is ready'}</Typography>
              <Typography sx={{ color: palette.muted, fontSize: 12, mt: 0.6 }}>{clients.length ? 'Try changing your search or status filter.' : 'Add your first client to start tracking your relationships.'}</Typography>
              {!clients.length && <Button onClick={openCreate} startIcon={<AddRounded />} variant="contained" sx={{ mt: 2, textTransform: 'none', borderRadius: 2 }}>Add first client</Button>}
            </Box>
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Box sx={{ minWidth: 780 }}>
                <ClientList onEditClient={openEdit} />
              </Box>
            </Box>
          )}
          <Divider sx={{ borderColor: palette.border }} />
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ px: 2.7, py: 1.5 }}>
            <Typography sx={{ fontSize: 11, color: palette.muted }}>Showing {filteredClients.length} of {clients.length} clients</Typography>
            <Button size="small" startIcon={<RefreshRounded />} onClick={() => void loadClients()} sx={{ textTransform: 'none', color: palette.muted }}>Refresh data</Button>
          </Stack>
        </Card>

        {activeView === 'overview' && <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mt: 3, pb: 1 }}>
          <Typography sx={{ color: palette.muted, fontSize: 11 }}>Orbit CRM · Client intelligence dashboard</Typography>
          <Typography sx={{ color: palette.muted, fontSize: 11 }}>Data is calculated from your saved client records.</Typography>
        </Stack>}
      </Container>

      <ClientForm open={isFormOpen} onClose={closeForm} onSubmit={selectedClient ? handleUpdate : handleCreate} initialData={selectedClient} />
      <Snackbar open={!!notification} autoHideDuration={4500} onClose={() => setNotification(null)} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        {notification ? <Alert severity={notification.type} onClose={() => setNotification(null)} sx={{ width: '100%' }}>{notification.message}</Alert> : undefined}
      </Snackbar>
      </Box>
    </Box>
  );
}

export default App;
