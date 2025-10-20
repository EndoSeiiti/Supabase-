import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'



interface OrderPayload {
  record: {
    id: string;
    customer_id: string;
    total: number;
    status: string;
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { status: 200 })
  }

  try {
    const payload: OrderPayload = await req.json()
    const newOrder = payload.record

    if (!newOrder || !newOrder.id) {
        return new Response('Invalid request.', { status: 400 })
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '', 
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '' 
    )

    const { data: customer, error: userError } = await supabaseClient
      .from('users')
      .select('email, name')
      .eq('id', newOrder.customer_id)
      .single()

    if (userError || !customer) {
      console.error('Erro ao procurar cliente:', userError?.message)
      return new Response('Cliente não encontrado, mas processamento concluído.', { status: 200 })
    }
    
    const emailSubject = `Order Confirmation#${newOrder.id.substring(0, 8).toUpperCase()}`
    const emailBody = `Hello, ${customer.name}!\n\nYour order has been confirmed.\n\nThank you!`

    console.log(`simulação de envio de email`)
    console.log(`to: ${customer.email}`)
    console.log(`subject: ${emailSubject}`)
    console.log(`body: ${emailBody}`)
    
    return new Response(JSON.stringify({ 
      message: 'Email de confirmação processado com sucesso.', 
      sent_to: customer.email 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })

  } catch (error) {
    console.error('Erro ao precessar email:', error)
    return new Response(JSON.stringify({ error: 'Internal server error.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
})