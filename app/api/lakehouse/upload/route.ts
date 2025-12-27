import { NextRequest, NextResponse } from 'next/server';

// Force Node.js runtime for file upload handling (Edge runtime has limitations)
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
    const lakehouseUrl = process.env.NEXT_PUBLIC_LAKEHOUSE_URL || 'http://localhost:8080/api/v1';

    console.log('[upload/route.ts] === UPLOAD PROXY DEBUG ===');
    console.log('[upload/route.ts] NEXT_PUBLIC_LAKEHOUSE_URL:', process.env.NEXT_PUBLIC_LAKEHOUSE_URL);
    console.log('[upload/route.ts] Resolved lakehouseUrl:', lakehouseUrl);
    console.log('[upload/route.ts] Target URL:', `${lakehouseUrl}/upload`);
    console.log('[upload/route.ts] Request method:', request.method);
    console.log('[upload/route.ts] Content-Type:', request.headers.get('content-type'));

    try {
        // Get the form data from the incoming request
        const formData = await request.formData();

        // Log form data fields (for debugging)
        const formFields: string[] = [];
        formData.forEach((value, key) => {
            if (value instanceof File) {
                formFields.push(`${key}: [File: ${value.name}, size: ${value.size}]`);
            } else {
                formFields.push(`${key}: ${value}`);
            }
        });
        console.log('[upload/route.ts] FormData fields:', formFields.join(', '));

        // Forward to datalakehouse
        console.log('[upload/route.ts] Forwarding to backend...');
        const response = await fetch(`${lakehouseUrl}/upload`, {
            method: 'POST',
            body: formData,
        });

        console.log('[upload/route.ts] Backend response status:', response.status);
        console.log('[upload/route.ts] Backend response statusText:', response.statusText);

        // Read the response body as text first to handle parse errors
        const responseText = await response.text();
        console.log('[upload/route.ts] Backend response body (first 500 chars):', responseText.substring(0, 500));

        // Try to parse as JSON
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('[upload/route.ts] Failed to parse backend response as JSON:', parseError);
            return NextResponse.json(
                {
                    error: 'Invalid response from datalakehouse',
                    details: responseText.substring(0, 200),
                    status: response.status
                },
                { status: 502 }
            );
        }

        if (!response.ok) {
            console.error('[upload/route.ts] Backend returned error:', data);
            return NextResponse.json(data, { status: response.status });
        }

        console.log('[upload/route.ts] Upload successful, jobId:', data.jobId);
        return NextResponse.json(data);
    } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const errorStack = error instanceof Error ? error.stack : undefined;

        console.error('[upload/route.ts] === PROXY ERROR ===');
        console.error('[upload/route.ts] Error message:', errorMessage);
        console.error('[upload/route.ts] Error stack:', errorStack);
        console.error('[upload/route.ts] Attempted URL:', `${lakehouseUrl}/upload`);

        // Detect specific error types
        let userMessage = 'Failed to connect to datalakehouse';
        let statusCode = 500;

        if (errorMessage.includes('ECONNREFUSED') || errorMessage.includes('fetch failed')) {
            userMessage = `Cannot connect to datalakehouse at ${lakehouseUrl}. Is the backend running?`;
            statusCode = 503;
        } else if (errorMessage.includes('ENOTFOUND')) {
            userMessage = `Cannot resolve datalakehouse host. Check NEXT_PUBLIC_LAKEHOUSE_URL in .env.local`;
            statusCode = 503;
        } else if (errorMessage.includes('timeout')) {
            userMessage = 'Connection to datalakehouse timed out';
            statusCode = 504;
        }

        return NextResponse.json(
            {
                error: userMessage,
                message: errorMessage,
                targetUrl: `${lakehouseUrl}/upload`,
                env: {
                    NEXT_PUBLIC_LAKEHOUSE_URL: process.env.NEXT_PUBLIC_LAKEHOUSE_URL || '(not set)'
                }
            },
            { status: statusCode }
        );
    }
}
