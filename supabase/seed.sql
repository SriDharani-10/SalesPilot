-- Sample products (safe to re-run)
insert into public.products (name, category, description, tags) values
('Enterprise Asset Management Platform', 'Platform', 'Cloud-based inventory of hardware, software licenses and cloud resources with automated license reclamation and ITSM connectors.', array['asset','inventory','cloud','license','endpoint','itsm','tracking','saas']),
('Fleet Telemetry Suite', 'Logistics', 'Real-time vehicle telemetry, predictive maintenance scheduling and driver behaviour reporting with ERP integrations.', array['fleet','vehicle','telemetry','logistics','driver','maintenance','sap']),
('Secure Patient Engagement Portal', 'Healthcare', 'HIPAA-aligned patient communication and secure document workflows with SSO and clinic-level administration.', array['healthcare','patient','clinic','hipaa','sso','document','compliance']),
('Onboarding and KYC Automation', 'Financial Services', 'Automated customer onboarding with KYC document checks, audit logging and role-based access for compliance teams.', array['kyc','onboarding','compliance','audit','financial','fintech','role-based','applications']),
('Retail Forecast and Order Sync', 'Retail', 'Demand forecasting and omnichannel order synchronization for stores and e-commerce storefronts.', array['retail','inventory','forecast','omnichannel','shopify','stores','orders']),
('Predictive Maintenance Cloud', 'Manufacturing', 'IoT sensor ingestion and predictive maintenance models with live plant dashboards.', array['manufacturing','iot','sensor','machine','predictive','maintenance','dashboard']),
('Student and Parent Communications Hub', 'Education', 'Student information system connector and parent communication tools for schools and trusts.', array['education','student','parent','school','communication'])
on conflict (name) do nothing;

-- Sample leads: owned by the FIRST user in public.users (create a sign-up user first).
insert into public.leads (owner_id, company_name, contact_person, email, phone, industry, requirements, source, status)
select u.id, v.company_name, v.contact_person, v.email, v.phone, v.industry, v.requirements, v.source, v.status
from (select id from public.users order by created_at limit 1) u
cross join (values
  ('TechNova Solutions', 'Rahul Sharma', 'rahul.sharma@technovasolutions.io', '+1 415 555 0142', 'Information Technology',
   'We need a cloud-based asset management software to centralize tracking for 1,400+ employee endpoints, SaaS licenses, and multi-cloud infrastructure across 4 regional offices.', 'Inbound', 'New'),
  ('Meridian Logistics', 'Elena Rostova', 'elena.rostova@meridianlogistics.com', '+44 20 7946 0321', 'Logistics & Transportation',
   'Real-time fleet telemetry and predictive maintenance scheduling for 320 vehicles, with driver behaviour reporting and integration with our SAP ERP. Budget approved for Q1.', 'Referral', 'Researching'),
  ('Apex Health Systems', 'Dr. Marcus Webb', 'mwebb@apexhealth.org', '+1 312 555 0187', 'Healthcare',
   'HIPAA-compliant patient communication portal and secure document workflows across 12 clinics. SSO with Azure AD is required and the CIO makes the final decision.', 'Event', 'Qualified'),
  ('Northstar FinTech', 'Priya Raman', 'priya.raman@northstarfin.com', '+91 80 4000 1234', 'Financial Services',
   'Customer onboarding automation with KYC document checks and audit logging. Processing 5,000 applications per month with role-based access for compliance teams.', 'Outbound', 'Contacted'),
  ('Bluepeak Retail', 'Claire Bennett', 'claire.bennett@bluepeakretail.com', '', 'Retail & E-commerce',
   'Inventory forecasting and omnichannel order sync for 60 stores and a Shopify storefront. Replenishment is manual today and we want it live before the holiday season.', 'Partner', 'New'),
  ('Greenfield Education Trust', 'Daniel Okafor', 'dokafor@greenfieldedu.org', '', 'Education',
   'Student information system migration and parent communication tool for 14 schools. Budget is tight and the board decides next quarter.', 'Inbound', 'New')
) as v(company_name, contact_person, email, phone, industry, requirements, source, status);
