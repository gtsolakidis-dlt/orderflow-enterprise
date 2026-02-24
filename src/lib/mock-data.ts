// Mock Data Layer — Generated from Order types.xlsx
// This file provides realistic mock data for the OrderFlow Enterprise UI
// so frontend development can proceed independently of the backend.

import { Order, OrchestrationPlan, OrchestrationStep, DashboardMetrics, OrderStatus, InteractingSystem, StepType } from '@/types';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const exactDataJson = require('./exact-excel-data.json');

// ============================================================
// ORCHESTRATION PLANS (ALL plans from Order types.xlsx)
// ============================================================

const createStep = (
    priority: number,
    name: string,
    system: InteractingSystem,
    bound: 'IN' | 'OUT',
    mandatory: boolean,
    commType: StepType,
    status: OrderStatus = 'SUCCESS'
): OrchestrationStep => ({
    stepId: `S${priority}`,
    stepPriority: priority,
    name,
    system,
    bound,
    mandatory,
    communicationType: commType,
    status,
    startedAt: new Date(Date.UTC(2026, 1, 20, 10, 0) - (30 - priority) * 60000).toISOString(),
    completedAt: status === 'PENDING' ? undefined : new Date(Date.UTC(2026, 1, 20, 10, 0) - (29 - priority) * 60000).toISOString(),
    retryCount: 0,
});

// ============================================================
// Realistic payload templates per system/operation
// ============================================================

function generatePayload(step: OrchestrationStep, orderId: string, orderIdx: number): Record<string, unknown> {
    const base = {
        transactionId: `TXN-${orderId}-${step.stepPriority}`,
        correlationId: orderId,
        timestamp: step.startedAt,
        system: step.system,
        operation: step.name,
        bound: step.bound,
        communicationType: step.communicationType,
    };

    // SAP outbound calls
    if (step.system === 'SAP' && step.bound === 'OUT') {
        if (step.name.includes('Business Partner')) {
            return {
                ...base,
                request: {
                    firstName: 'Georgios',
                    lastName: 'Papadopoulos',
                    taxId: `EL${100000000 + orderIdx}`,
                    partnerCategory: '1',
                    partnerType: 'CUSTOMER',
                    address: { street: 'Leoforos Syggrou', houseNo: `${120 + orderIdx}`, city: 'Athens', postalCode: '11745', country: 'GR' },
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 500,
                    error: 'SYSTEM_UNAVAILABLE',
                    message: 'SAP IS-U backend temporarily unreachable. Connection pool exhausted.',
                    sapMessageClass: 'ZCR',
                    sapMessageNo: '001',
                } : {
                    httpStatus: 200,
                    businessPartnerId: `BP-${200000 + orderIdx}`,
                    accountGroup: 'ZRES',
                    createdTimestamp: step.completedAt,
                },
            };
        }
        if (step.name.includes('Connection Object')) {
            return {
                ...base,
                request: {
                    premise: `PREM-${3000 + orderIdx}`,
                    connectionType: 'ELEC',
                    voltage: 'LOW',
                    gridArea: 'DEDDIE-ATH-SOUTH',
                    meterPoint: `MP-${7000 + orderIdx}`,
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 422, error: 'VALIDATION_ERROR', message: 'Meter point already assigned to another connection object.',
                } : {
                    httpStatus: 200,
                    connectionObjectId: `CO-${4000 + orderIdx}`,
                    status: 'ACTIVE',
                },
            };
        }
        if (step.name.includes('Premise')) {
            return {
                ...base,
                request: {
                    connectionObjectId: `CO-${4000 + orderIdx}`,
                    premiseType: 'RESIDENTIAL',
                    gridOperator: 'DEDDIE',
                    supplyVoltage: '230V',
                    region: 'Attica',
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 500, error: 'TIMEOUT', message: 'Request timed out after 30000ms.',
                } : {
                    httpStatus: 200,
                    premiseId: `PREM-${3000 + orderIdx}`,
                    status: 'CREATED',
                },
            };
        }
        if (step.name.includes('Installation')) {
            return {
                ...base,
                request: {
                    premiseId: `PREM-${3000 + orderIdx}`,
                    installationType: 'SMART_METER',
                    meterSerialNo: `MTR-${8000 + orderIdx}`,
                    tariffType: 'G1N',
                    contractStart: '2026-03-01',
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 409, error: 'CONFLICT', message: 'Installation already exists for this premise.',
                } : {
                    httpStatus: 201,
                    installationId: `INST-${5000 + orderIdx}`,
                    deviceId: `DEV-${6000 + orderIdx}`,
                    status: 'INSTALLED',
                },
            };
        }
        if (step.name.includes('Billing Address')) {
            return {
                ...base,
                request: {
                    businessPartnerId: `BP-${200000 + orderIdx}`,
                    billingAddress: { street: 'Ermou', houseNo: '45', city: 'Athens', postalCode: '10563', country: 'GR' },
                },
                response: { httpStatus: 200, updated: true },
            };
        }
        if (step.name.includes('Change Product')) {
            return {
                ...base,
                request: {
                    installationId: `INST-${5000 + orderIdx}`,
                    currentProduct: 'G1N',
                    newProduct: 'G1N_GREEN',
                    effectiveDate: '2026-03-01',
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 400, error: 'INVALID_PRODUCT', message: 'Product G1N_GREEN not available for customer segment.',
                } : { httpStatus: 200, changeOrderId: `CHG-${9000 + orderIdx}`, status: 'SCHEDULED' },
            };
        }
        if (step.name.includes('Change Addon')) {
            return {
                ...base,
                request: {
                    installationId: `INST-${5000 + orderIdx}`,
                    addonType: step.stepPriority % 2 === 0 ? 'NIGHT_TARIFF' : 'SOLAR_FEED_IN',
                    action: 'ADD',
                },
                response: { httpStatus: 200, addonId: `ADD-${orderIdx}-${step.stepPriority}`, status: 'ACTIVATED' },
            };
        }
        if (step.name.includes('Move Out')) {
            return {
                ...base,
                request: {
                    installationId: `INST-${5000 + orderIdx}`,
                    moveOutDate: '2026-02-28',
                    finalMeterRead: 45217,
                    reason: 'CUSTOMER_REQUEST',
                },
                response: step.status === 'FAILED' ? {
                    httpStatus: 422, error: 'PENDING_BALANCE', message: 'Outstanding balance must be settled before move-out.',
                } : { httpStatus: 200, contractEndDate: '2026-02-28', status: 'TERMINATED' },
            };
        }
        if (step.name.includes('Reconnection')) {
            return {
                ...base,
                request: {
                    installationId: `INST-${5000 + orderIdx}`,
                    reconnectionDate: '2026-03-05',
                    reason: 'PAYMENT_RECEIVED',
                },
                response: { httpStatus: 200, serviceOrderId: `SO-${orderIdx}`, status: 'SCHEDULED' },
            };
        }
        // Fallback SAP
        return {
            ...base,
            request: { installationId: `INST-${5000 + orderIdx}`, action: step.name },
            response: { httpStatus: 200, status: 'OK' },
        };
    }

    // SAP inbound callbacks
    if (step.system === 'SAP' && step.bound === 'IN') {
        return {
            ...base,
            callbackPayload: {
                messageId: `MSG-${orderId}-${step.stepPriority}`,
                sourceSystem: 'SAP_ISU',
                eventType: step.name.replace(/ /g, '_').toUpperCase(),
                status: step.status === 'FAILED' ? 'ERROR' : 'COMPLETED',
                referenceIds: {
                    businessPartnerId: `BP-${200000 + orderIdx}`,
                    installationId: `INST-${5000 + orderIdx}`,
                },
                timestamp: step.completedAt || step.startedAt,
                ...(step.status === 'FAILED' ? {
                    errorDetails: {
                        sapReturnCode: 'E',
                        messageClass: 'ZCR',
                        messageNumber: '042',
                        messageText: `Callback processing failed: ${step.name} returned non-zero exit code from BAPI.`,
                    },
                } : {}),
            },
        };
    }

    // Salesforce outbound calls
    if (step.system === 'SF') {
        if (step.name.includes('Customer Account')) {
            return {
                ...base,
                request: {
                    accountName: 'Georgios Papadopoulos',
                    sapBPId: `BP-${200000 + orderIdx}`,
                    recordType: 'Residential_Customer',
                    billingEmail: 'g.papadopoulos@example.gr',
                },
                response: { httpStatus: 200, sfAccountId: `001${String.fromCharCode(65 + orderIdx % 26)}X000001`, status: 'UPDATED' },
            };
        }
        if (step.name.includes('Service Point')) {
            return {
                ...base,
                request: {
                    premiseId: `PREM-${3000 + orderIdx}`,
                    serviceType: 'ELECTRICITY',
                    meterPointId: `MP-${7000 + orderIdx}`,
                    gridOperator: 'DEDDIE',
                },
                response: { httpStatus: 201, sfServicePointId: `a0B${orderIdx}e00000SP`, status: 'CREATED' },
            };
        }
        if (step.name.includes('Service Account')) {
            return {
                ...base,
                request: {
                    accountId: `001${String.fromCharCode(65 + orderIdx % 26)}X000001`,
                    servicePointId: `a0B${orderIdx}e00000SP`,
                    startDate: '2026-03-01',
                },
                response: { httpStatus: 201, sfServiceAccountId: `a0C${orderIdx}e00000SA`, status: 'ACTIVE' },
            };
        }
        if (step.name.includes('Contract')) {
            return {
                ...base,
                request: {
                    accountId: `001${String.fromCharCode(65 + orderIdx % 26)}X000001`,
                    productCode: 'G1N_RESIDENTIAL',
                    contractStart: '2026-03-01',
                    duration: 12,
                    autoRenew: true,
                },
                response: { httpStatus: 201, sfContractId: `800${orderIdx}e00000CON`, contractNumber: `CON-2026-${orderIdx}`, status: 'ACTIVATED' },
            };
        }
        if (step.name.includes('Asset')) {
            return {
                ...base,
                request: {
                    accountId: `001${String.fromCharCode(65 + orderIdx % 26)}X000001`,
                    assetName: `Smart Meter MTR-${8000 + orderIdx}`,
                    serialNumber: `MTR-${8000 + orderIdx}`,
                    installDate: '2026-03-01',
                },
                response: { httpStatus: 201, sfAssetId: `02i${orderIdx}e00000AST`, status: 'INSTALLED' },
            };
        }
        if (step.name.includes('Meter')) {
            return {
                ...base,
                request: {
                    servicePointId: `a0B${orderIdx}e00000SP`,
                    meterType: 'SMART',
                    serialNumber: `MTR-${8000 + orderIdx}`,
                    manufacturer: 'Landis+Gyr',
                },
                response: { httpStatus: 201, sfMeterId: `a0D${orderIdx}e00000MTR`, status: 'REGISTERED' },
            };
        }
        if (step.name.includes('Premise')) {
            return {
                ...base,
                request: {
                    sapPremiseId: `PREM-${3000 + orderIdx}`,
                    address: { street: 'Leoforos Syggrou', city: 'Athens', postalCode: '11745' },
                    type: 'RESIDENTIAL',
                },
                response: { httpStatus: 201, sfPremiseId: `a0E${orderIdx}e00000PRM`, status: 'SYNCED' },
            };
        }
        if (step.name.includes('Billing Address')) {
            return {
                ...base,
                request: {
                    accountId: `001${String.fromCharCode(65 + orderIdx % 26)}X000001`,
                    billingAddress: { street: 'Ermou', houseNo: '45', city: 'Athens', postalCode: '10563' },
                },
                response: { httpStatus: 200, status: 'UPDATED' },
            };
        }
        // Fallback SF
        return {
            ...base,
            request: { accountId: `001XX000001`, action: step.name },
            response: { httpStatus: 200, status: 'OK' },
        };
    }

    // OIC calls
    if (step.system === 'OIC') {
        return {
            ...base,
            request: {
                subscriptionType: step.name.includes('Delete') ? 'CANCEL' : 'CREATE',
                serviceId: `EV-CHARGE-${orderIdx}`,
                customerId: `CUST-${orderIdx}`,
                chargingStationId: `CS-ATH-${1000 + orderIdx}`,
                plan: 'HOME_CHARGER_BASIC',
            },
            response: step.status === 'FAILED' ? {
                httpStatus: 503, error: 'SERVICE_UNAVAILABLE', message: 'OIC endpoint not responding.',
            } : {
                httpStatus: step.name.includes('Delete') ? 200 : 201,
                subscriptionId: `SUB-EV-${orderIdx}`,
                status: step.name.includes('Delete') ? 'CANCELLED' : 'ACTIVE',
            },
        };
    }

    // MW (Middleware) fallback
    return {
        ...base,
        request: { action: step.name, orderId },
        response: { status: 'PROCESSED' },
    };
}

// ============================================================
// ALL 10 ORCHESTRATION PLANS from Order types.xlsx
// ============================================================

export const ORCHESTRATION_PLANS: OrchestrationPlan[] = [
    // 1. MoveIn — Switch In (27 steps)
    {
        planName: 'MoveIn',
        orderType: 'Switch In',
        steps: [
            createStep(1, 'Create Business Partner', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Business Partner Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(3, 'Update Customer Account', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(4, 'Create Connection Object', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(5, 'Connection Object Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(6, 'Create Premise', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(7, 'Premise Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(8, 'Create Salesforce Premise', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(9, 'Create Installation', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(10, 'First Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(11, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(12, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(13, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(14, 'Update Billing Address', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(15, 'Billing Address Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(16, 'Update Salesforce Billing Address', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(17, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(18, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(19, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(20, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(21, 'Second Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(22, 'Create Salesforce Premise', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(23, 'Create Meter', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(24, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(25, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(26, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(27, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 2. Modification — Change Tariff (7 steps)
    {
        planName: 'Modification',
        orderType: 'Change Tariff',
        steps: [
            createStep(1, 'Change Product', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(2, 'Change Product Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(3, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(4, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(5, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(7, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 3. Modification — Activate VAS (7 steps) *** WAS MISSING ***
    {
        planName: 'Modification',
        orderType: 'Activate VAS',
        steps: [
            createStep(1, 'Change Product', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Change Product Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(3, 'Change Addon', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(4, 'Change Addon Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(5, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(7, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 4. Reconnection (9 steps)
    {
        planName: 'Reconnection',
        orderType: 'Reconnection',
        steps: [
            createStep(1, 'Create Reconnection', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(2, 'Create Reconnection Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(3, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(4, 'First Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(5, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(6, 'Second Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(7, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(8, 'Third Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(9, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 5. MoveOut (12 steps)
    {
        planName: 'MoveOut',
        orderType: 'MoveOut',
        steps: [
            createStep(1, 'Update Billing Address', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Billing Address Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(3, 'Create Move Out', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(4, 'Create Move Out Callback (Contract Callback)', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(5, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(6, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(7, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(8, 'Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(9, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(10, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(11, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(12, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 6. Succession (26 steps)
    {
        planName: 'Succession',
        orderType: 'Succession',
        steps: [
            createStep(1, 'Create Move Out', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(2, 'Create Move Out Callback (Contract Callback)', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(3, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(4, 'Create Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(5, 'Create Business Partner', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Business Partner Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(7, 'Update Customer Account', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(8, 'Create Installation', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(9, 'First Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(10, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(11, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(12, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(13, 'Update Billing Address', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(14, 'Billing Address Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(15, 'Update Salesforce Billing Address', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(16, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(17, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(18, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(19, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(20, 'Second Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(21, 'Create Salesforce Premise', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(22, 'Create Meter', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(23, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(24, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(25, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(26, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 7. Renewal (7 steps)
    {
        planName: 'Renewal',
        orderType: 'Renewal',
        steps: [
            createStep(1, 'Change Product', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(2, 'Change Product Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(3, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(4, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(5, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(7, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 8. Modification — Modification (7 steps) *** WAS MISSING ***
    {
        planName: 'Modification',
        orderType: 'Modification',
        steps: [
            createStep(1, 'Change Product', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Change Product Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(3, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(4, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(5, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(7, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 9. Modification — EV (9 steps)
    {
        planName: 'Modification',
        orderType: 'EV',
        steps: [
            createStep(1, 'Create Subscription', 'OIC', 'OUT', false, 'SYNC_OUT'),
            createStep(1, 'Delete Subscription', 'OIC', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Change Product', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(3, 'Change Product Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(4, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(5, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(6, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(7, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(8, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
    // 10. GasMoveIn — Switch In (28 steps, incl. dual priority 6)
    {
        planName: 'GasMoveIn',
        orderType: 'Switch In',
        steps: [
            createStep(1, 'Create Business Partner', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(2, 'Business Partner Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(3, 'Update Customer Account', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(4, 'Create Connection Object', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(5, 'Connection Object Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(6, 'Create Premise', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(6, 'Update Premise', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(7, 'Premise Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(8, 'Create Salesforce Premise', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(9, 'Create Installation', 'SAP', 'OUT', true, 'SYNC_OUT'),
            createStep(10, 'First Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(11, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(12, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(13, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(14, 'Update Billing Address', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(15, 'Billing Address Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(16, 'Update Salesforce Billing Address', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(17, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(18, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(19, 'Change Addon', 'SAP', 'OUT', false, 'SYNC_OUT'),
            createStep(20, 'Change Addon Callback', 'SAP', 'IN', false, 'ASYNC_IN'),
            createStep(21, 'Second Installation Callback', 'SAP', 'IN', true, 'ASYNC_IN'),
            createStep(22, 'Create Salesforce Premise', 'SF', 'OUT', false, 'SYNC_OUT'),
            createStep(23, 'Create Meter', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(24, 'Create Service Point', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(25, 'Create Service Account', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(26, 'Create Salesforce Contract', 'SF', 'OUT', true, 'SYNC_OUT'),
            createStep(27, 'Create Asset', 'SF', 'OUT', true, 'SYNC_OUT'),
        ],
    },
];


// ============================================================
// REAL ORDERS FROM Order types.xlsx — Production Data
// ============================================================

// Step status mapping: XLSX uses Completed/Skipped/Failed/Pending/Received/In Progress
type XlsxStepStatus = 'Completed' | 'Skipped' | 'Failed' | 'Pending' | 'Received';
function mapStatus(s: XlsxStepStatus): OrderStatus {
    if (s === 'Completed') return 'SUCCESS';
    if (s === 'Failed' || s === 'Received') return 'FAILED';
    if (s === 'Skipped') return 'SKIPPED' as OrderStatus;
    return 'PENDING';
}

interface RealOrderDef {
    orderId: string;
    transactionId: string;
    orderNumber: string;
    planIdx: number; // index into ORCHESTRATION_PLANS
    orderStatus: OrderStatus;
    customer: string;
    pod: string;
    channel: string;
    createdAt: string;
    updatedAt: string;
    // step overrides: [stepIndex, status, errorMessage?]
    stepOverrides: [number, XlsxStepStatus, string?][];
}

const REAL_ORDERS: RealOrderDef[] = [
    // ── MoveIn Orders (planIdx 0) ─────────────────────────────
    {
        orderId: '801TY00000m2UsoYAE', transactionId: 'f3048590-7875-4093-95e7-d7915b770291',
        orderNumber: '01129165', planIdx: 0, orderStatus: 'SUCCESS',
        customer: 'ΣΤΥΛΙΑΝΗ ΒΑΡΟΥΞΑΚΗ', pod: '553629740', channel: 'ΚΑΤΑΣΤΗΜΑ ΠΩΛΗΣΕΩΝ ΧΑΝΙΩΝ',
        createdAt: '2026-02-17T07:20:35.000Z', updatedAt: '2026-02-19T15:09:29.107Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'], [2, 'Skipped'], // BP skipped
            [3, 'Completed'], [4, 'Completed'], [5, 'Completed'], [6, 'Completed'],
            [7, 'Completed'], [8, 'Completed'], [9, 'Completed'], [10, 'Completed'],
            [11, 'Completed'], [12, 'Completed'],
            [13, 'Skipped'], [14, 'Skipped'], [15, 'Skipped'], // Billing addr skipped
            [16, 'Skipped'], [17, 'Skipped'], [18, 'Skipped'], [19, 'Skipped'], // Addons skipped
            [20, 'Completed'], [21, 'Completed'], [22, 'Completed'], [23, 'Completed'],
            [24, 'Completed'], [25, 'Completed'], [26, 'Completed'],
        ],
    },
    {
        orderId: '801TY00000m3F2CYAU', transactionId: '471e104b-9e22-4982-8aab-92af47612612',
        orderNumber: '01130741', planIdx: 0, orderStatus: 'FAILED',
        customer: 'ΧΡΗΣΤΟΣ ΣΑΜΑΡΑΣ', pod: '824073834', channel: 'ΤΟΜ.ΕΜΠΟΡ.&ΛΕΙΤΟΥΡΓ.ΥΠΟΣΤ.ΠΕΡΙΦ.Β',
        createdAt: '2026-02-17T10:02:59.000Z', updatedAt: '2026-02-17T10:21:20.433Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'], [2, 'Skipped'],
            [3, 'Skipped'], [4, 'Skipped'], [5, 'Skipped'], [6, 'Skipped'], [7, 'Skipped'],
            [8, 'Completed'], [9, 'Completed'], [10, 'Completed'], [11, 'Completed'], [12, 'Completed'],
            [13, 'Completed'],
            [14, 'Received', 'Αριθμ.κατοικίας και ταχυδρομ.κώδικας 66200 δεν είναι οδός ΠΡΟΣΟΤΣΑΝΗ και χώρα GR'],
            [15, 'Pending'], [16, 'Skipped'], [17, 'Skipped'], [18, 'Skipped'], [19, 'Skipped'],
            [20, 'Pending'], [21, 'Skipped'], [22, 'Pending'], [23, 'Pending'],
            [24, 'Pending'], [25, 'Pending'], [26, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mGUhuYAG', transactionId: '14fc6b2f-6c95-4842-a4a9-2478de4a38d6',
        orderNumber: '01141190', planIdx: 0, orderStatus: 'ACTIVE',
        customer: 'ΑΣΗΜΙΝΑ ΨΩΜΑΔΕΛΗ', pod: '553543266', channel: 'ΤΟΜ ΔΙΑΔΙΚΑΣΙΩΝ ΠΩΛΗΣΕΩΝ',
        createdAt: '2026-02-19T16:50:38.000Z', updatedAt: '2026-02-19T17:10:20.190Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'], [2, 'Skipped'],
            [3, 'Skipped'], [4, 'Skipped'], [5, 'Skipped'], [6, 'Skipped'],
            [7, 'Completed'], [8, 'Completed'], [9, 'Completed'], [10, 'Completed'],
            [11, 'Completed'], [12, 'Completed'], [13, 'Completed'], [14, 'Completed'],
            [15, 'Skipped'], [16, 'Skipped'], [17, 'Skipped'], [18, 'Skipped'],
            [19, 'Pending'], [20, 'Skipped'], [21, 'Pending'], [22, 'Pending'],
            [23, 'Pending'], [24, 'Pending'], [25, 'Pending'], [26, 'Pending'],
        ],
    },
    // ── MoveOut Orders (planIdx 4) ────────────────────────────
    {
        orderId: '801TY00000lxuCoYAI', transactionId: 'a6bcdc72-cd11-4804-9bdb-e6246a0ae535',
        orderNumber: '01127272', planIdx: 4, orderStatus: 'SUCCESS',
        customer: 'ΕΥΑΓΓΕΛΙΑ ΕΥΣΤΑΘΙΑΔΟΥ', pod: '220123374', channel: 'ΤΟΜ.ΕΜΠΟΡ.&ΛΕΙΤΟΥΡΓ.ΥΠΟΣΤ.ΠΕΡΙΦ.Β',
        createdAt: '2026-02-16T10:47:22.000Z', updatedAt: '2026-02-19T14:58:56.567Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'],
            [2, 'Completed'], [3, 'Completed'], [4, 'Completed'], [5, 'Completed'], [6, 'Completed'],
            [7, 'Completed'], [8, 'Completed'], [9, 'Completed'], [10, 'Completed'], [11, 'Completed'],
        ],
    },
    {
        orderId: '801TY00000lgyj4YAA', transactionId: '460a1960-5a49-4b2b-a378-2389b4354b49',
        orderNumber: '01119142', planIdx: 4, orderStatus: 'FAILED',
        customer: 'ΓΕΩΡΓΙΟΣ ΦΟΥΝΤΑΣ', pod: '440545074', channel: 'Teleperformance',
        createdAt: '2026-02-12T16:52:58.000Z', updatedAt: '2026-02-13T07:28:38.620Z',
        stepOverrides: [
            [0, 'Completed'], [1, 'Completed'],
            [2, 'Failed', 'Move out date 16.03.2026 must be between today and maximum 7 days from today'],
            [3, 'Pending'], [4, 'Pending'], [5, 'Pending'], [6, 'Pending'],
            [7, 'Pending'], [8, 'Pending'], [9, 'Pending'], [10, 'Pending'], [11, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000lfjNvYAI', transactionId: 'b346e078-9749-4600-a502-7ed0bd7e1e33',
        orderNumber: '01116803', planIdx: 4, orderStatus: 'FAILED',
        customer: 'ΣΠΥΡΟΣ ΒΛΑΧΟΓΙΩΡΓΟΣ', pod: '934539736', channel: 'ΚΑΤΑΣΤΗΜΑ ΠΩΛΗΣΕΩΝ ΑΝΩ ΠΑΤΗΣΙΩΝ',
        createdAt: '2026-02-12T09:04:48.000Z', updatedAt: '2026-02-12T09:06:52.500Z',
        stepOverrides: [
            [0, 'Completed'],
            [1, 'Failed', 'Existing Tax number 000000000 is invalid for BP 1102682050'],
            [2, 'Failed'], [3, 'Pending'], [4, 'Pending'], [5, 'Pending'], [6, 'Pending'],
            [7, 'Pending'], [8, 'Pending'], [9, 'Pending'], [10, 'Pending'], [11, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mJcAnYAK', transactionId: 'b1716e3c-8f73-4c40-be6c-d45067825ecf',
        orderNumber: '01142181', planIdx: 4, orderStatus: 'ACTIVE',
        customer: 'ΚΩΝΣΤΑΝΤΙΝΟΣ ΚΑΤΣΑΡΟΣ', pod: '100710537', channel: 'MEDIATEL',
        createdAt: '2026-02-20T08:10:29.000Z', updatedAt: '2026-02-20T08:14:34.617Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'],
            [2, 'Completed'], [3, 'Completed'], [4, 'Completed'], [5, 'Completed'], [6, 'Completed'],
            [7, 'Pending'], [8, 'Pending'], [9, 'Pending'], [10, 'Pending'], [11, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mJPwmYAG', transactionId: '99854b6a-568c-44a8-a23d-805910522287',
        orderNumber: '01142000', planIdx: 4, orderStatus: 'ACTIVE',
        customer: 'ΦΩΤΕΙΝΗ ΚΑΤΣΙΒΕΛΙΔΟΥ', pod: '822566946', channel: 'MEDIATEL',
        createdAt: '2026-02-20T08:08:00.000Z', updatedAt: '2026-02-20T08:12:26.740Z',
        stepOverrides: [
            [0, 'Skipped'], [1, 'Skipped'],
            [2, 'Completed'], [3, 'Completed'], [4, 'Completed'], [5, 'Completed'], [6, 'Completed'],
            [7, 'Pending'], [8, 'Pending'], [9, 'Pending'], [10, 'Pending'], [11, 'Pending'],
        ],
    },
    // ── Succession Orders (planIdx 5) ─────────────────────────
    {
        orderId: '801TY00000jQFpYYAW', transactionId: 'succ-txn-001',
        orderNumber: '01100001', planIdx: 5, orderStatus: 'SUCCESS',
        customer: 'ΣΩΜΑ ΕΛΛΗΝΩΝ ΠΡΟΣΚΟΠΩΝ', pod: '553200100', channel: 'Store',
        createdAt: '2026-02-10T09:00:00.000Z', updatedAt: '2026-02-12T14:30:00.000Z',
        stepOverrides: Array.from({ length: 26 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus]),
    },
    {
        orderId: '801TY00000m1yo9YAA', transactionId: 'succ-txn-002',
        orderNumber: '01100002', planIdx: 5, orderStatus: 'SUCCESS',
        customer: 'ΔΗΜΗΤΡΙΟΣ ΣΑΚΕΛΛΑΡΙΟΥ', pod: '553200200', channel: 'Store',
        createdAt: '2026-02-11T10:00:00.000Z', updatedAt: '2026-02-13T11:00:00.000Z',
        stepOverrides: Array.from({ length: 26 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus]),
    },
    {
        orderId: '801TY00000mJTqgYAG', transactionId: 'succ-txn-003',
        orderNumber: '01100003', planIdx: 5, orderStatus: 'FAILED',
        customer: 'ΑΠΟΣΤΟΛΟΣ ΓΙΑΝΝΟΠΟΥΛΟΣ', pod: '553200300', channel: 'Call Center',
        createdAt: '2026-02-14T08:00:00.000Z', updatedAt: '2026-02-14T09:15:00.000Z',
        stepOverrides: [
            ...(Array.from({ length: 7 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus])),
            [7, 'Failed', 'BP does not have a telephone number'],
            ...(Array.from({ length: 18 }, (_, i) => [i + 8, 'Pending'] as [number, XlsxStepStatus])),
        ],
    },
    {
        orderId: '801TY00000mFq13YAC', transactionId: 'succ-txn-004',
        orderNumber: '01100004', planIdx: 5, orderStatus: 'FAILED',
        customer: 'ΦΩΤΕΙΝΗ ΤΣΟΤΡΑ', pod: '553200400', channel: 'Store',
        createdAt: '2026-02-15T11:00:00.000Z', updatedAt: '2026-02-15T12:30:00.000Z',
        stepOverrides: [
            ...(Array.from({ length: 15 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus])),
            [15, 'Failed', 'Ενεργοποιημένο Add-on FIXH — δεν επιτρέπεται αλλαγή'],
            ...(Array.from({ length: 10 }, (_, i) => [i + 16, 'Pending'] as [number, XlsxStepStatus])),
        ],
    },
    {
        orderId: '801TY00000mJ4NiYAK', transactionId: 'succ-txn-005',
        orderNumber: '01100005', planIdx: 5, orderStatus: 'ACTIVE',
        customer: 'ΜΑΡΙΑ ΕΛΕΝΗ ΠΡΟΚΟΠΙΟΥ', pod: '553200500', channel: 'Store',
        createdAt: '2026-02-18T09:00:00.000Z', updatedAt: '2026-02-19T10:00:00.000Z',
        stepOverrides: [
            ...(Array.from({ length: 12 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus])),
            ...(Array.from({ length: 14 }, (_, i) => [i + 12, 'Pending'] as [number, XlsxStepStatus])),
        ],
    },
    {
        orderId: '801TY00000mJkBaYAK', transactionId: 'succ-txn-006',
        orderNumber: '01100006', planIdx: 5, orderStatus: 'ACTIVE',
        customer: 'ΕΛΕΝΗ ΠΑΠΑΔΟΠΟΥΛΟΥ', pod: '553200600', channel: 'Call Center',
        createdAt: '2026-02-19T14:00:00.000Z', updatedAt: '2026-02-20T08:00:00.000Z',
        stepOverrides: [
            ...(Array.from({ length: 9 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus])),
            ...(Array.from({ length: 17 }, (_, i) => [i + 9, 'Pending'] as [number, XlsxStepStatus])),
        ],
    },
    // ── Modification Orders (planIdx 7 = Modification/Modification) ──
    {
        orderId: '801TY00000mHY6WYAW', transactionId: 'mod-txn-001',
        orderNumber: '01200001', planIdx: 7, orderStatus: 'SUCCESS',
        customer: 'ΟΛΓΑ ΚΟΝΤΟΠΟΥΛΟΥ', pod: '553300100', channel: 'Store',
        createdAt: '2026-02-13T09:00:00.000Z', updatedAt: '2026-02-13T09:45:00.000Z',
        stepOverrides: Array.from({ length: 7 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus]),
    },
    {
        orderId: '801TY00000mJ5bUYAS', transactionId: 'mod-txn-002',
        orderNumber: '01200002', planIdx: 7, orderStatus: 'SUCCESS',
        customer: 'ΚΩΝΣΤΑΝΤΙΝΟΣ ΝΤΟΥΖΓΟΣ', pod: '553300200', channel: 'Call Center',
        createdAt: '2026-02-14T10:00:00.000Z', updatedAt: '2026-02-14T10:30:00.000Z',
        stepOverrides: Array.from({ length: 7 }, (_, i) => [i, 'Completed'] as [number, XlsxStepStatus]),
    },
    {
        orderId: '801TY00000mFcxSYAS', transactionId: 'mod-txn-003',
        orderNumber: '01200003', planIdx: 7, orderStatus: 'FAILED',
        customer: 'ΚΩΝΣΤΑΝΤΙΝΟΣ ΛΙΛΙΟΣ', pod: '553300300', channel: 'Store',
        createdAt: '2026-02-16T08:00:00.000Z', updatedAt: '2026-02-16T08:20:00.000Z',
        stepOverrides: [
            [0, 'Completed'], [1, 'Completed'],
            [2, 'Failed', 'Λάθος Add-on id 4A — μη αναγνωρίσιμο προϊόν'],
            [3, 'Pending'], [4, 'Skipped'], [5, 'Skipped'], [6, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mDXH6YAO', transactionId: 'mod-txn-004',
        orderNumber: '01200004', planIdx: 7, orderStatus: 'FAILED',
        customer: 'ΓΑΒΡΙΗΛ ΤΣΙΡΚΟΣ', pod: '553300400', channel: 'Call Center',
        createdAt: '2026-02-17T07:00:00.000Z', updatedAt: '2026-02-17T07:15:00.000Z',
        stepOverrides: [
            [0, 'Failed', 'Μη επιτρεπτό τιμολόγιο LVOHB8 — δεν υφίσταται στο σύστημα SAP'],
            [1, 'Pending'], [2, 'Pending'], [3, 'Pending'], [4, 'Pending'], [5, 'Pending'], [6, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mJguNYAS', transactionId: 'mod-txn-005',
        orderNumber: '01200005', planIdx: 7, orderStatus: 'ACTIVE',
        customer: 'ΓΕΩΡΓΙΟΣ ΟΙΚΟΝΟΜΟΥ', pod: '553300500', channel: 'Store',
        createdAt: '2026-02-19T11:00:00.000Z', updatedAt: '2026-02-19T11:20:00.000Z',
        stepOverrides: [
            [0, 'Completed'], [1, 'Completed'], [2, 'Completed'], [3, 'Completed'],
            [4, 'Pending'], [5, 'Pending'], [6, 'Pending'],
        ],
    },
    {
        orderId: '801TY00000mFDZBYA4', transactionId: 'mod-txn-006',
        orderNumber: '01200006', planIdx: 7, orderStatus: 'ACTIVE',
        customer: 'ΜΑΡΙΑ ΚΑΠΕΤΑΝΑΚΗ', pod: '553300600', channel: 'Store',
        createdAt: '2026-02-20T06:00:00.000Z', updatedAt: '2026-02-20T06:10:00.000Z',
        stepOverrides: [
            [0, 'Completed'], [1, 'Pending'], [2, 'Pending'], [3, 'Pending'],
            [4, 'Pending'], [5, 'Pending'], [6, 'Pending'],
        ],
    },
];

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const exactData = exactDataJson as Record<string, any[]>;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function findExactOrderInfo(orderId: string): any {
    for (const key of Object.keys(exactData)) {
        const list = exactData[key];
        const match = list.find((o) => o.orderId === orderId);
        if (match) return match;
    }
    return null;
}

function buildOrderFromDef(def: RealOrderDef): Order {
    const plan = ORCHESTRATION_PLANS[def.planIdx];
    const exactInfo = findExactOrderInfo(def.orderId);

    const steps = plan.steps.map((step, i) => {
        const override = def.stepOverrides.find(([idx]) => idx === i);
        let xlsxStatus = override ? override[1] : 'Completed';

        let customError: string | undefined = override?.[2];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let exactRequest: any = undefined;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let exactResponse: any = undefined;
        let exactTimestamp: string | undefined = undefined;

        // If we found the exact order from the JSON exports, we override the definition
        if (exactInfo && exactInfo.steps) {
            // Find step by exact name
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const exactStep = exactInfo.steps.find((s: any) => s.name === step.name);
            if (exactStep) {
                // Determine status directly from excel step status if not explicitly overriden?
                // Actually the exact json contains the true statuses and payloads!
                xlsxStatus = exactStep.status;
                exactRequest = exactStep.request;
                exactResponse = exactStep.response;
                exactTimestamp = exactStep.timestamp;

                if (xlsxStatus === 'Failed' && !customError) {
                    if (exactResponse && typeof exactResponse === 'object') {
                        if (exactResponse.message) {
                            customError = exactResponse.message;
                        } else if (exactResponse.errorDescription && exactResponse.errorDescription !== 'OK') {
                            customError = exactResponse.errorDescription;
                        } else if (Array.isArray(exactResponse.etResults) && exactResponse.etResults.length > 0) {
                            customError = exactResponse.etResults[0].message;
                        } else if (Array.isArray(exactResponse.EtResults) && exactResponse.EtResults.length > 0) {
                            customError = exactResponse.EtResults[0].message;
                        }
                    }
                }
            } else {
                xlsxStatus = 'Skipped';
            }
        }

        const status = mapStatus(xlsxStatus);

        const enrichedStep: OrchestrationStep = {
            ...step,
            stepId: `S${i + 1}`,
            status: xlsxStatus === 'Skipped' ? ('SKIPPED' as OrderStatus) : status,
            errorMessage: customError,
        };

        if (xlsxStatus !== 'Skipped') {
            const fallbackPayload = generatePayload(enrichedStep, def.orderId, REAL_ORDERS.indexOf(def));
            enrichedStep.payload = {
                transactionId: fallbackPayload.transactionId,
                correlationId: def.orderId,
                timestamp: exactTimestamp || fallbackPayload.timestamp,
                system: step.system,
                operation: step.name,
                bound: step.bound,
                communicationType: step.communicationType,
                request: exactRequest !== undefined ? exactRequest : fallbackPayload.request || fallbackPayload.callbackPayload,
                response: exactResponse !== undefined ? exactResponse : fallbackPayload.response,
            };
        }
        return enrichedStep;
    });

    // Enforcement of linear step execution: 
    // We cannot have orders with pending steps prior to completed ones.
    // So, find the first step that is NOT 'SUCCESS' or 'SKIPPED'. 
    // ALL steps after it MUST be 'PENDING'.
    let foundBlocker = false;
    const finalSteps = steps.map(step => {
        if (foundBlocker) {
            return { ...step, status: 'PENDING' as OrderStatus, completedAt: undefined, startedAt: undefined };
        }
        if (step.status !== 'SUCCESS' && step.status !== 'SKIPPED') {
            foundBlocker = true;
        }
        return step;
    });

    const failedStep = finalSteps.find(s => s.status === 'FAILED' || s.status === 'ACTIVE' || s.status === 'PENDING');

    return {
        orderId: def.orderId,
        externalRef: def.orderNumber,
        sfOrderId: def.orderId,
        mwOrderId: `MW-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        status: exactInfo ? exactInfo.status : def.orderStatus,
        pod: def.pod,
        orderType: plan.orderType,
        planName: plan.planName,
        source: 'SF',
        createdAt: def.createdAt,
        updatedAt: def.updatedAt,
        currentStep: failedStep ? finalSteps.indexOf(failedStep) + 1 : finalSteps.length,
        totalSteps: finalSteps.length,
        slaDeadline: new Date(new Date(def.createdAt).getTime() + 48 * 3600000).toISOString(),
        steps: finalSteps,
        customer: def.customer,
        channel: def.channel,
    };
}

export const MOCK_ORDERS: Order[] = REAL_ORDERS.map(buildOrderFromDef);


// ============================================================
// MOCK DASHBOARD METRICS
// ============================================================

export const MOCK_DASHBOARD_METRICS: DashboardMetrics = {
    totalOrders: 12450,
    successRate: 94.2,
    failedOrders: 142,
    activeOrders: 583,
    avgResolutionTime: '12m 34s',
    failuresBySystem: [
        { system: 'SAP IS-U', count: 92 },
        { system: 'Salesforce', count: 31 },
        { system: 'OIC', count: 12 },
        { system: 'Middleware', count: 7 },
    ],
    failuresByType: [
        { type: 'Switch In', count: 45 },
        { type: 'Change Tariff', count: 28 },
        { type: 'MoveOut', count: 22 },
        { type: 'Reconnection', count: 18 },
        { type: 'Succession', count: 15 },
        { type: 'Activate VAS', count: 11 },
        { type: 'Renewal', count: 8 },
        { type: 'Modification', count: 7 },
        { type: 'EV', count: 6 },
    ],
    dailyTrend: [
        { date: '2026-02-07', success: 892, failed: 12, pending: 38 },
        { date: '2026-02-08', success: 845, failed: 18, pending: 42 },
        { date: '2026-02-09', success: 921, failed: 9, pending: 31 },
        { date: '2026-02-10', success: 876, failed: 14, pending: 35 },
        { date: '2026-02-11', success: 903, failed: 11, pending: 44 },
        { date: '2026-02-12', success: 958, failed: 8, pending: 29 },
        { date: '2026-02-13', success: 812, failed: 21, pending: 48 },
        { date: '2026-02-14', success: 867, failed: 16, pending: 37 },
        { date: '2026-02-15', success: 934, failed: 10, pending: 33 },
        { date: '2026-02-16', success: 889, failed: 13, pending: 41 },
        { date: '2026-02-17', success: 945, failed: 15, pending: 36 },
        { date: '2026-02-18', success: 878, failed: 19, pending: 45 },
        { date: '2026-02-19', success: 912, failed: 11, pending: 32 },
        { date: '2026-02-20', success: 856, failed: 17, pending: 39 },
    ],
};
