import { Client, ClientFormData } from '../types/client';

// Demo mode is intentionally local-first: no localhost API or backend is required.
// Data persists in this browser's localStorage and can be backed up as JSON/CSV.
const STORAGE_KEY = 'orbit-crm-demo-clients-v1';
const DEMO_MODE = !process.env.REACT_APP_API_URL;

const daysAgo = (days: number) => new Date(Date.now() - days * 86400000).toISOString();

const seedClients = (): Client[] => [
  { id:'demo-001', firstName:'Aarav', lastName:'Sharma', email:'aarav.sharma@example.com', phone:'+91 98765 43210', company:'Northstar Labs', notes:'Interested in a customer portal and CRM integration.', lastInteraction:daysAgo(2), status:'active', createdAt:daysAgo(170), updatedAt:daysAgo(2) },
  { id:'demo-002', firstName:'Priya', lastName:'Nair', email:'priya.nair@example.com', phone:'+91 98765 43211', company:'BluePeak Consulting', notes:'Asked for a product walkthrough next week.', lastInteraction:daysAgo(5), status:'potential', createdAt:daysAgo(12), updatedAt:daysAgo(5) },
  { id:'demo-003', firstName:'Rohan', lastName:'Mehta', email:'rohan.mehta@example.com', phone:'+91 98765 43212', company:'Vertex Digital', notes:'Existing account. Renewal discussion in progress.', lastInteraction:daysAgo(8), status:'active', createdAt:daysAgo(260), updatedAt:daysAgo(8) },
  { id:'demo-004', firstName:'Ananya', lastName:'Rao', email:'ananya.rao@example.com', phone:'+91 98765 43213', company:'Greenline Retail', notes:'Needs inventory and billing automation.', lastInteraction:daysAgo(18), status:'potential', createdAt:daysAgo(28), updatedAt:daysAgo(18) },
  { id:'demo-005', firstName:'Kabir', lastName:'Kapoor', email:'kabir.kapoor@example.com', phone:'+91 98765 43214', company:'Orbit Finance', notes:'Follow up on API access requirements.', lastInteraction:daysAgo(42), status:'inactive', createdAt:daysAgo(330), updatedAt:daysAgo(42) },
  { id:'demo-006', firstName:'Meera', lastName:'Iyer', email:'meera.iyer@example.com', phone:'+91 98765 43215', company:'Cedar Health', notes:'Interested in workflow automation.', lastInteraction:daysAgo(1), status:'active', createdAt:daysAgo(6), updatedAt:daysAgo(1) },
  { id:'demo-007', firstName:'Ishaan', lastName:'Verma', email:'ishaan.verma@example.com', phone:'+91 98765 43216', company:'Summit Education', notes:'Proposal shared; awaiting feedback.', lastInteraction:daysAgo(11), status:'potential', createdAt:daysAgo(65), updatedAt:daysAgo(11) },
  { id:'demo-008', firstName:'Diya', lastName:'Patel', email:'diya.patel@example.com', phone:'+91 98765 43217', company:'BrightPath Media', notes:'Requested a marketing dashboard demo.', lastInteraction:daysAgo(3), status:'active', createdAt:daysAgo(95), updatedAt:daysAgo(3) },
  { id:'demo-009', firstName:'Arjun', lastName:'Reddy', email:'arjun.reddy@example.com', phone:'+91 98765 43218', company:'Apex Manufacturing', notes:'Revisit requirements after quarter close.', lastInteraction:daysAgo(75), status:'inactive', createdAt:daysAgo(210), updatedAt:daysAgo(75) },
  { id:'demo-010', firstName:'Sana', lastName:'Khan', email:'sana.khan@example.com', phone:'+91 98765 43219', company:'CloudNine Systems', notes:'Wants a custom SaaS MVP estimate.', lastInteraction:daysAgo(4), status:'potential', createdAt:daysAgo(19), updatedAt:daysAgo(4) },
  { id:'demo-011', firstName:'Vihaan', lastName:'Joshi', email:'vihaan.joshi@example.com', phone:'+91 98765 43220', company:'SilverOak Logistics', notes:'Active implementation partner.', lastInteraction:daysAgo(14), status:'active', createdAt:daysAgo(145), updatedAt:daysAgo(14) },
  { id:'demo-012', firstName:'Tara', lastName:'Das', email:'tara.das@example.com', phone:'+91 98765 43221', company:'UrbanNest', notes:'Initial discovery call completed.', lastInteraction:daysAgo(22), status:'potential', createdAt:daysAgo(43), updatedAt:daysAgo(22) },
];

const readLocal = (): Client[] => {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as Client[];
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
  const initial = seedClients();
  writeLocal(initial);
  return initial;
};

export const resetDemoData = async (): Promise<Client[]> => {
  const fresh = seedClients();
  writeLocal(fresh);
  return fresh;
};

const writeLocal = (clients: Client[]) => {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(clients, null, 2));
};

const makeId = () => `client-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const localApi = {
  async getClients(): Promise<Client[]> {
    return readLocal().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async getClient(id: string): Promise<Client> {
    const client = readLocal().find(item => item.id === id);
    if (!client) throw new Error('Client not found');
    return client;
  },
  async createClient(data: ClientFormData): Promise<Client> {
    const now = new Date().toISOString();
    const client: Client = { ...data, id: makeId(), createdAt: now, updatedAt: now };
    writeLocal([client, ...readLocal()]);
    return client;
  },
  async updateClient(id: string, data: ClientFormData): Promise<Client> {
    const clients = readLocal();
    const index = clients.findIndex(item => item.id === id);
    if (index < 0) throw new Error('Client not found');
    const updated = { ...clients[index], ...data, updatedAt: new Date().toISOString() };
    clients[index] = updated;
    writeLocal(clients);
    return updated;
  },
  async deleteClient(id: string): Promise<void> {
    writeLocal(readLocal().filter(item => item.id !== id));
  },
  async updateClientInteraction(id: string, notes: string): Promise<Client> {
    const clients = readLocal();
    const index = clients.findIndex(item => item.id === id);
    if (index < 0) throw new Error('Client not found');
    const updated = { ...clients[index], notes, lastInteraction: new Date().toISOString(), updatedAt: new Date().toISOString() };
    clients[index] = updated;
    writeLocal(clients);
    return updated;
  },
  async replaceAll(clients: Client[]): Promise<void> {
    writeLocal(clients);
  },
  async exportAll(): Promise<Client[]> {
    return readLocal();
  },
};

const remoteApi = {
  async getClients(): Promise<Client[]> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients`); if (!response.ok) throw new Error('API request failed'); return response.json(); },
  async getClient(id: string): Promise<Client> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients/${id}`); if (!response.ok) throw new Error('API request failed'); return response.json(); },
  async createClient(data: ClientFormData): Promise<Client> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) }); if (!response.ok) throw new Error('API request failed'); return response.json(); },
  async updateClient(id: string, data: ClientFormData): Promise<Client> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients/${id}`, { method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data) }); if (!response.ok) throw new Error('API request failed'); return response.json(); },
  async deleteClient(id: string): Promise<void> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients/${id}`, { method:'DELETE' }); if (!response.ok) throw new Error('API request failed'); },
  async updateClientInteraction(id: string, notes: string): Promise<Client> { const response = await fetch(`${process.env.REACT_APP_API_URL}/api/clients/${id}/interaction`, { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({notes}) }); if (!response.ok) throw new Error('API request failed'); return response.json(); },
};

export const apiService = {
  ...((DEMO_MODE ? localApi : remoteApi)),
  isDemoMode: DEMO_MODE,
  exportAll: localApi.exportAll,
  replaceAll: localApi.replaceAll,
};
