import { z } from 'zod';

// PropertyDocument validation
export const PropertyDocumentSchema = z.object({
    property_id: z.string().uuid(),
    unit_id: z.string().uuid().optional(),
    document_type: z.enum(['lease_contract', 'inspection_report', 'maintenance_log', 'photo', 'certificate', 'invoice', 'insurance', 'permit', 'other']),
    title: z.string().min(1).max(255),
    description: z.string().optional(),
    file_url: z.string().url(),
    file_name: z.string().optional(),
    file_size: z.number().positive().optional(),
    file_type: z.string().optional(),
    tags: z.array(z.string()).optional(),
    relevant_date: z.string().date().optional(),
    expiration_date: z.string().date().optional(),
    status: z.enum(['draft', 'review', 'approved', 'rejected']).default('draft'),
    org_id: z.string().uuid()
});

// DocumentApprovalWorkflow validation
export const DocumentApprovalWorkflowSchema = z.object({
    name: z.string().min(1).max(255),
    document_types: z.array(z.string()).nonempty(),
    approvers: z.array(z.object({
        email: z.string().email(),
        order: z.number().positive()
    })).nonempty(),
    is_active: z.boolean().default(true),
    property_id: z.string().uuid().optional(),
    org_id: z.string().uuid()
});

// DocumentIntegration validation
export const DocumentIntegrationSchema = z.object({
    integration_type: z.enum(['google_drive', 'dropbox', 'asana', 'jira', 'accounting_software']),
    name: z.string().min(1).max(255),
    is_active: z.boolean().default(true),
    config: z.record(z.any()).optional(),
    sync_documents: z.boolean().default(false),
    sync_approvals: z.boolean().default(false),
    org_id: z.string().uuid()
});

// LeaseContract validation
export const LeaseContractSchema = z.object({
    unit_id: z.string().uuid(),
    tenant_id: z.string().uuid(),
    contract_number: z.string().optional(),
    start_date: z.string().date(),
    end_date: z.string().date().optional(),
    is_indefinite: z.boolean().default(true),
    base_rent: z.number().positive(),
    utility_prepayment: z.number().nonnegative().default(0),
    deposit_amount: z.number().nonnegative().optional(),
    status: z.enum(['active', 'terminated', 'ended', 'draft']).default('active'),
    org_id: z.string().uuid()
});

// Tenant validation
export const TenantSchema = z.object({
    first_name: z.string().min(1).max(255),
    last_name: z.string().min(1).max(255),
    email: z.string().email().optional(),
    phone: z.string().optional(),
    unit_id: z.string().uuid(),
    property_id: z.string().uuid(),
    move_in_date: z.string().date().optional(),
    status: z.enum(['aktiv', 'gekuendigt', 'ausgezogen']).default('aktiv'),
    org_id: z.string().uuid()
});

// Property validation
export const PropertySchema = z.object({
    name: z.string().min(1).max(255),
    street: z.string().min(1).max(255),
    zip_code: z.string().regex(/^\d{5}$/),
    city: z.string().min(1).max(255),
    country: z.string().default('Deutschland'),
    property_type: z.enum(['mehrfamilienhaus', 'einfamilienhaus', 'wohnung', 'gewerbe', 'gemischt']),
    construction_year: z.number().int().positive().optional(),
    total_area: z.number().positive().optional(),
    status: z.enum(['active', 'inactive', 'sold']).default('active'),
    org_id: z.string().uuid()
});

// Helper function for validation
export const validateData = (schema, data) => {
    const result = schema.safeParse(data);
    if (!result.success) {
        return {
            valid: false,
            errors: result.error.flatten().fieldErrors
        };
    }
    return {
        valid: true,
        data: result.data
    };
};