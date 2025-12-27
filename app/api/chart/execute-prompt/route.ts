import { NextRequest, NextResponse } from 'next/server';

/**
 * Next.js API Route: Proxy to Chart-API /execute-prompt
 * This eliminates CORS issues by routing through same-origin
 */

const CHART_API_URL = process.env.CHART_API_URL || 'http://localhost:8000';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();

        console.log('[Chart Proxy] Forwarding to:', `${CHART_API_URL}/execute-prompt`);
        console.log('[Chart Proxy] Body:', JSON.stringify(body));

        const response = await fetch(`${CHART_API_URL}/execute-prompt`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        console.log('[Chart Proxy] Response status:', response.status);

        return NextResponse.json(data, { status: response.status });
    } catch (error) {
        console.error('[Chart Proxy] Error:', error);
        return NextResponse.json(
            { error: 'Failed to connect to Chart API', details: String(error) },
            { status: 500 }
        );
    }
}

// Handle OPTIONS for CORS preflight
export async function OPTIONS() {
    return new NextResponse(null, {
        status: 200,
        headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
    });
}
