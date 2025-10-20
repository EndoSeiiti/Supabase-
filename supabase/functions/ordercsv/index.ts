import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

Deno.serve(async (req) => {
  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '', 
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' 
  )
  
  const url = new URL(req.url);
  const orderId = url.searchParams.get('orderId');

  if (!orderId) {
    return new Response('Parametro orderId necessario', { status: 400 });
  }

  try {
    const { data: items, error } = await supabaseClient
      .from('order_items')
      .select(`
        quantity,
        price,
        products (name)
      `)
      .eq('order_id', orderId)

    if (error) throw error;
    
    if (!items || items.length === 0) {
        return new Response(`No item found for items ${orderId}.`, { status: 404 });
    }

    const headers = ["Product", "Quantity", "unit price", "Subtotal"];
    
    const csvContent = [
      headers.join(';'), 
      ...items.map((item: any) => {
        const subtotal = item.quantity * item.price;
        return `${item.products.name};${item.quantity};${item.price.toFixed(2)};${subtotal.toFixed(2)}`;
      })
    ].join('\n'); 
    
    return new Response(csvContent, {
      status: 200,
      headers: { 
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="order_${orderId.substring(0, 8)}.csv"`, 
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (e) {
    console.error('Erro na função CSV:', e);
    return new Response(JSON.stringify({ error: 'Erro ao gerar CSV.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});