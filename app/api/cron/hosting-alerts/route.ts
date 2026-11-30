import { NextResponse } from 'next/server';
import { supabaseAdmin as supabase } from '@/lib/supabase-admin';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
    const authHeader = request.headers.get('authorization');

    // 1. Validación de seguridad (CRON_SECRET de Vercel)
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    try {
        const BREVO_API_KEY = process.env.BREVO_API_KEY;
        const SENDER_EMAIL = process.env.SENDER_EMAIL || 'hello@dibrand.co';
        const SENDER_NAME = process.env.SENDER_NAME || 'Dibrand';

        if (!BREVO_API_KEY) {
            console.error('Falta BREVO_API_KEY en las variables de entorno.');
            return NextResponse.json({ error: 'Missing BREVO_API_KEY configuration' }, { status: 500 });
        }

        // 2. Determinar la ventana de 5 días
        const targetStart = new Date();
        targetStart.setDate(targetStart.getDate() + 5);
        targetStart.setUTCHours(0, 0, 0, 0);

        const targetEnd = new Date(targetStart);
        targetEnd.setDate(targetEnd.getDate() + 1);

        // 3. Consultar clientes activos con vencimiento exacto en 5 días
        const { data: clients, error } = await supabase
            .from('hosting_clients')
            .select(`
                *,
                hosting_plans (
                    name,
                    price_ars,
                    price_usd
                )
            `)
            .gte('expiration_date', targetStart.toISOString())
            .lt('expiration_date', targetEnd.toISOString());

        if (error) {
            throw new Error(`Error en Supabase: ${error.message}`);
        }

        if (!clients || clients.length === 0) {
            return NextResponse.json({ success: true, message: 'No hay vencimientos en 5 días.', emailsSent: 0 });
        }

        // 4. Leer plantilla HTML
        let templateHtml = '';
        try {
            const templatePath = path.join(process.cwd(), 'data', 'templates', 'hosting-alert.html');
            templateHtml = await fs.promises.readFile(templatePath, 'utf-8');
        } catch (err: any) {
            console.error('Error leyendo la plantilla HTML:', err);
            return NextResponse.json({ error: 'Template not found' }, { status: 500 });
        }

        let emailsSent = 0;
        const errors: any[] = [];

        // 5. Enviar correos vía Brevo
        for (const client of clients) {
            if (!client.email) {
                console.warn(`Cliente ${client.first_name || ''} ${client.last_name || ''} sin email. Se omite.`);
                continue;
            }

            // Calcular importe (custom_price_override o precio del plan)
            let amount = 0;
            if (client.custom_price_override !== null && client.custom_price_override !== undefined && client.custom_price_override !== '') {
                amount = Number(client.custom_price_override);
            } else if (client.hosting_plans) {
                amount = client.currency === 'USD'
                    ? Number(client.hosting_plans.price_usd)
                    : Number(client.hosting_plans.price_ars);
            }

            const formattedAmount = amount.toLocaleString('es-AR');
            const currency = client.currency || 'ARS';

            const expDate = new Date(client.expiration_date);
            const formattedDate = expDate.toLocaleDateString('es-AR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                timeZone: 'UTC'
            });

            const htmlContent = templateHtml
                .replace(/{{first_name}}/g, client.first_name || 'Cliente')
                .replace(/{{domain}}/g, client.domain || '')
                .replace(/{{expiration_date}}/g, formattedDate)
                .replace(/{{amount}}/g, formattedAmount)
                .replace(/{{currency}}/g, currency);

            const payload = {
                sender: { name: SENDER_NAME, email: SENDER_EMAIL },
                to: [{ email: client.email, name: `${client.first_name || ''} ${client.last_name || ''}`.trim() || client.domain }],
                subject: `Recordatorio de vencimiento de servicio - ${client.domain}`,
                htmlContent: htmlContent
            };

            const response = await fetch('https://api.brevo.com/v3/smtp/email', {
                method: 'POST',
                headers: {
                    'accept': 'application/json',
                    'api-key': BREVO_API_KEY,
                    'content-type': 'application/json'
                },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                emailsSent++;
            } else {
                const responseData = await response.json();
                errors.push({ email: client.email, error: responseData });
                console.error(`Error enviando a ${client.email}:`, responseData);
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Alertas procesadas correctamente',
            emailsSent,
            errors: errors.length > 0 ? errors : undefined
        });

    } catch (err: any) {
        console.error('Error procesando cron de hosting:', err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
