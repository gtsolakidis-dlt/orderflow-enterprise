import { MOCK_ORDERS } from '@/lib/mock-data';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const stream = new ReadableStream({
        start(controller) {
            const encoder = new TextEncoder();

            // Send initial ping to establish connection
            controller.enqueue(encoder.encode('data: {"type": "connected"}\n\n'));

            const interval = setInterval(() => {
                // Select a random authentic order from our mock data
                const randomOrder = MOCK_ORDERS[Math.floor(Math.random() * MOCK_ORDERS.length)];

                // Determine step status based on the selected order's status, or inject simulated failures
                const isSuccess = Math.random() > 0.3; // 70% chance of success for notifications
                // Pluck the system from the latest step or assign a random one if empty
                const systems = ['SAP', 'Salesforce', 'OIC', 'Middleware'];
                const targetSystem = randomOrder.steps && randomOrder.steps.length > 0
                    ? randomOrder.steps[randomOrder.steps.length - 1].system
                    : systems[Math.floor(Math.random() * systems.length)];

                const event = {
                    type: "order_update",
                    orderId: randomOrder.orderId,
                    orderType: randomOrder.orderType,
                    status: isSuccess ? 'SUCCESS' : 'FAILED',
                    system: targetSystem,
                    message: isSuccess
                        ? `Step completed successfully for ${randomOrder.orderType} in ${targetSystem}`
                        : `Integration timeout communicating with ${targetSystem} for order ${randomOrder.orderId}`
                };

                controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
            }, 60000); // Emits a random event every 60 seconds to reduce spam

            request.signal.addEventListener('abort', () => {
                clearInterval(interval);
                controller.close();
            });
        }
    });

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            'Connection': 'keep-alive',
        },
    });
}
