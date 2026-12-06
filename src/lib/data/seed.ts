import type { Activity, CurrentUser, Followup, Lead, Product } from '../types';

export interface MemoryState {
  users: CurrentUser[];
  leads: Lead[];
  products: Product[];
  reports: import('../types').ResearchReport[];
  followups: Followup[];
  activities: Activity[];
}

export const DEMO_USERS: Record<'salesperson' | 'manager', CurrentUser> = {
  salesperson: { id: 'demo-sam', name: 'Sam Rivera', email: 'sam.rivera@salespilot.demo', role: 'salesperson' },
  manager: { id: 'demo-alex', name: 'Alex Morgan', email: 'alex.morgan@salespilot.demo', role: 'manager' },
};

const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();

type LeadData = Omit<Lead, 'id' | 'ownerName' | 'createdAt' | 'updatedAt'>;
const lead = (id: string, d: LeadData, days: number): Lead => ({
  ...d,
  id,
  ownerName: '',
  createdAt: ago(days),
  updatedAt: ago(Math.max(days - 1, 0)),
});

export const SEED_PRODUCTS: Product[] = [
  { id: 'prod-eam', name: 'Enterprise Asset Management Platform', category: 'Platform',
    description: 'Cloud-based inventory of hardware, software licenses and cloud resources with automated license reclamation and ITSM connectors.',
    tags: ['asset', 'inventory', 'cloud', 'license', 'endpoint', 'itsm', 'tracking', 'saas'] },
  { id: 'prod-fleet', name: 'Fleet Telemetry Suite', category: 'Logistics',
    description: 'Real-time vehicle telemetry, predictive maintenance scheduling and driver behaviour reporting with ERP integrations.',
    tags: ['fleet', 'vehicle', 'telemetry', 'logistics', 'driver', 'maintenance', 'sap'] },
  { id: 'prod-patient', name: 'Secure Patient Engagement Portal', category: 'Healthcare',
    description: 'HIPAA-aligned patient communication and secure document workflows with SSO and clinic-level administration.',
    tags: ['healthcare', 'patient', 'clinic', 'hipaa', 'sso', 'document', 'compliance'] },
  { id: 'prod-kyc', name: 'Onboarding and KYC Automation', category: 'Financial Services',
    description: 'Automated customer onboarding with KYC document checks, audit logging and role-based access for compliance teams.',
    tags: ['kyc', 'onboarding', 'compliance', 'audit', 'financial', 'fintech', 'role-based', 'applications'] },
  { id: 'prod-retail', name: 'Retail Forecast and Order Sync', category: 'Retail',
    description: 'Demand forecasting and omnichannel order synchronization for stores and e-commerce storefronts.',
    tags: ['retail', 'inventory', 'forecast', 'omnichannel', 'shopify', 'stores', 'orders'] },
  { id: 'prod-iot', name: 'Predictive Maintenance Cloud', category: 'Manufacturing',
    description: 'IoT sensor ingestion and predictive maintenance models with live plant dashboards.',
    tags: ['manufacturing', 'iot', 'sensor', 'machine', 'predictive', 'maintenance', 'dashboard'] },
  { id: 'prod-edu', name: 'Student and Parent Communications Hub', category: 'Education',
    description: 'Student information system connector and parent communication tools for schools and trusts.',
    tags: ['education', 'student', 'parent', 'school', 'communication'] },
];

export function seedState(): MemoryState {
  const leads: Lead[] = [
    lead('lead-technova', { companyName: 'TechNova Solutions', contactPerson: 'Rahul Sharma', email: 'rahul.sharma@technovasolutions.io',
      phone: '+1 415 555 0142', industry: 'Information Technology', source: 'Inbound', status: 'New', ownerId: DEMO_USERS.salesperson.id,
      requirements: 'We need a cloud-based asset management software to centralize tracking for 1,400+ employee endpoints, SaaS licenses, and multi-cloud infrastructure across 4 regional offices.' }, 1),
    lead('lead-meridian', { companyName: 'Meridian Logistics', contactPerson: 'Elena Rostova', email: 'elena.rostova@meridianlogistics.com',
      phone: '+44 20 7946 0321', industry: 'Logistics & Transportation', source: 'Referral', status: 'Researching', ownerId: DEMO_USERS.salesperson.id,
      requirements: 'Real-time fleet telemetry and predictive maintenance scheduling for 320 vehicles, with driver behaviour reporting and integration with our SAP ERP. Budget approved for Q1.' }, 3),
    lead('lead-apex', { companyName: 'Apex Health Systems', contactPerson: 'Dr. Marcus Webb', email: 'mwebb@apexhealth.org',
      phone: '+1 312 555 0187', industry: 'Healthcare', source: 'Event', status: 'Qualified', ownerId: DEMO_USERS.salesperson.id,
      requirements: 'HIPAA-compliant patient communication portal and secure document workflows across 12 clinics. SSO with Azure AD is required and the CIO makes the final decision.' }, 6),
    lead('lead-northstar', { companyName: 'Northstar FinTech', contactPerson: 'Priya Raman', email: 'priya.raman@northstarfin.com',
      phone: '+91 80 4000 1234', industry: 'Financial Services', source: 'Outbound', status: 'Contacted', ownerId: DEMO_USERS.manager.id,
      requirements: 'Customer onboarding automation with KYC document checks and audit logging. Processing 5,000 applications per month with role-based access for compliance teams.' }, 9),
    lead('lead-bluepeak', { companyName: 'Bluepeak Retail', contactPerson: 'Claire Bennett', email: 'claire.bennett@bluepeakretail.com',
      phone: '', industry: 'Retail & E-commerce', source: 'Partner', status: 'New', ownerId: DEMO_USERS.salesperson.id,
      requirements: 'Inventory forecasting and omnichannel order sync for 60 stores and a Shopify storefront. Replenishment is manual today and we want it live before the holiday season.' }, 2),
    lead('lead-greenfield', { companyName: 'Greenfield Education Trust', contactPerson: 'Daniel Okafor', email: 'dokafor@greenfieldedu.org',
      phone: '', industry: 'Education', source: 'Inbound', status: 'New', ownerId: DEMO_USERS.salesperson.id,
      requirements: 'Student information system migration and parent communication tool for 14 schools. Budget is tight and the board decides next quarter.' }, 4),
    lead('lead-vertex', { companyName: 'Vertex Manufacturing', contactPerson: 'Hannah Lindqvist', email: 'h.lindqvist@vertexmfg.de',
      phone: '+49 30 5555 0198', industry: 'Manufacturing', source: 'Event', status: 'Qualified', ownerId: DEMO_USERS.manager.id,
      requirements: 'Predictive maintenance for CNC machines across two plants with IoT sensor ingestion and live dashboards for plant managers.' }, 12),
  ];

  const activities: Activity[] = [
    { id: 'act-1', type: 'lead_created', leadId: 'lead-technova', leadName: 'TechNova Solutions', userId: DEMO_USERS.salesperson.id,
      userName: DEMO_USERS.salesperson.name, description: 'Created lead TechNova Solutions (Information Technology, Inbound).', createdAt: ago(1) },
    { id: 'act-2', type: 'research_completed', leadId: 'lead-meridian', leadName: 'Meridian Logistics', userId: DEMO_USERS.salesperson.id,
      userName: DEMO_USERS.salesperson.name, description: 'Research report generated (demo mode, 2 product matches).', createdAt: ago(2) },
    { id: 'act-3', type: 'product_matched', leadId: 'lead-meridian', leadName: 'Meridian Logistics', userId: DEMO_USERS.salesperson.id,
      userName: DEMO_USERS.salesperson.name, description: 'Matched Fleet Telemetry Suite to Meridian Logistics.', createdAt: ago(2) },
    { id: 'act-4', type: 'followup_approved', leadId: 'lead-northstar', leadName: 'Northstar FinTech', userId: DEMO_USERS.manager.id,
      userName: DEMO_USERS.manager.name, description: 'Follow-up email reviewed and approved.', createdAt: ago(5) },
    { id: 'act-5', type: 'lead_created', leadId: 'lead-vertex', leadName: 'Vertex Manufacturing', userId: DEMO_USERS.manager.id,
      userName: DEMO_USERS.manager.name, description: 'Created lead Vertex Manufacturing (Manufacturing, Event).', createdAt: ago(12) },
  ];

  return {
    users: [DEMO_USERS.salesperson, DEMO_USERS.manager],
    leads,
    products: SEED_PRODUCTS,
    reports: [],
    followups: [],
    activities,
  };
}
