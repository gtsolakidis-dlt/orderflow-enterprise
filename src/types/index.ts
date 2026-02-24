// OrderFlow Enterprise — Core Type Definitions
// These types define the data contracts between the UI and the BFF.

export type OrderStatus = 'SUCCESS' | 'FAILED' | 'PENDING' | 'ACTIVE' | 'SKIPPED' | 'TIMEOUT';

export type StepType = 'SYNC_OUT' | 'ASYNC_IN';

export type InteractingSystem = 'SAP' | 'SF' | 'OIC' | 'MW';

export interface OrchestrationStep {
    stepId: string;
    stepPriority: number;
    name: string;
    system: InteractingSystem;
    bound: 'IN' | 'OUT';
    mandatory: boolean;
    communicationType: StepType;
    status: OrderStatus;
    startedAt?: string;
    completedAt?: string;
    errorMessage?: string;
    asyncCallbackId?: string;  // Links an outbound call to its callback
    parentId?: string;         // For callbacks, references the parent outbound step
    payload?: Record<string, unknown>;
    retryCount?: number;
}

export interface OrchestrationPlan {
    planName: string;
    orderType: string;
    steps: OrchestrationStep[];
}

export interface Order {
    orderId: string;
    externalRef: string;
    sfOrderId: string;
    mwOrderId?: string;
    status: OrderStatus;
    pod: string;
    orderType: string;
    planName: string;
    source: InteractingSystem;
    createdAt: string;
    updatedAt: string;
    currentStep?: number;
    totalSteps: number;
    slaDeadline?: string;
    steps: OrchestrationStep[];
    customer?: string;
    channel?: string;
}

export interface DashboardMetrics {
    totalOrders: number;
    successRate: number;
    failedOrders: number;
    activeOrders: number;
    avgResolutionTime: string;
    failuresBySystem: { system: string; count: number }[];
    failuresByType: { type: string; count: number }[];
    dailyTrend: { date: string; success: number; failed: number; pending: number }[];
}

export interface SearchFilters {
    query: string;
    status?: OrderStatus;
    pod?: string;
    orderType?: string;
    source?: InteractingSystem;
    dateFrom?: string;
    dateTo?: string;
}

// Navigation
export interface NavItem {
    label: string;
    href: string;
    icon: string;
    badge?: string;
    children?: NavItem[];
}
