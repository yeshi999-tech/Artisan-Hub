// 1. Use the stable Deno standard library for the server
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

// 2. Use esm.sh for Stripe (pinned version, target set to deno)
import Stripe from "https://esm.sh/stripe@17.0.0?target=deno";

// 3. Use esm.sh for Supabase JS (pinned version)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

// Initialize Stripe
const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
  apiVersion: '2024-11-20.acacia',
  httpClient: Stripe.createFetchHttpClient(),
});

// Environment variables for Supabase
const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
const endpointSecret = Deno.env.get('STRIPE_WEBHOOK_SIGNING_SECRET') || '';

// Add CORS headers for webhook responses (optional but good practice)
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, stripe-signature',
};

serve(async (req) => {
  console.log('📨 Webhook request received. Method:', req.method);
  
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  // 1. Grab the signature from the headers
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    console.error('❌ No stripe-signature header found');
    return new Response('No signature', { 
      status: 400,
      headers: corsHeaders 
    });
  }

  try {
    // 2. Get the raw body text
    const body = await req.text();
    let event;

    // 3. Verify the event came from Stripe
    try {
      event = await stripe.webhooks.constructEventAsync(
        body, 
        signature, 
        endpointSecret
      );
    } catch (err) {
      console.error(`⚠️ Webhook signature verification failed.`, err.message);
      return new Response(`Webhook signature verification failed: ${err.message}`, { 
        status: 400,
        headers: corsHeaders 
      });
    }

    // 4. Handle the event
    console.log('✅ Event received:', event.type);
    
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const userId = session.metadata?.user_id;
      const amountTotal = session.amount_total ? session.amount_total / 100 : 0;

      console.log('📦 Session Details:', { sessionId: session.id, userId, amountTotal });

      // Validate required data
      if (!userId) {
        console.error('❌ No user_id found in session metadata');
        throw new Error('user_id is required in session metadata');
      }

      // Validate environment variables
      if (!supabaseUrl || !supabaseServiceKey) {
        console.error('❌ Missing Supabase env vars:', { 
          hasUrl: !!supabaseUrl, 
          hasKey: !!supabaseServiceKey 
        });
        throw new Error('Missing Supabase configuration');
      }

      // Initialize Supabase Admin Client
      console.log('🔐 Initializing Supabase admin client...');
      const supabase = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      });

      // 5. Insert Order into Database
      console.log('💾 Attempting to insert order...');
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id: userId,
          total_amount: amountTotal,
          status: 'completed',
          stripe_session_id: session.id
        })
        .select()
        .single();

      if (orderError) {
        console.error('❌ Order Insert Error:', orderError);
        console.error('Order Insert Error Code:', orderError.code);
        console.error('Order Insert Error Message:', orderError.message);
        throw orderError;
      }

      console.log('✅ Order created successfully:', { orderId: order.id });

      // B. Fetch Line Items from Stripe
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        expand: ['data.price.product'], // Expand to get the metadata we sent
      });

      // C. Prepare Order Items for Insert
      const orderItems = lineItems.data.map((item: any) => ({
        order_id: order.id,
        // Retrieve the product_id we saved in Step 1
        product_id: item.price.product.metadata.product_id,
        quantity: item.quantity,
        price_at_purchase: item.amount_total / 100 / item.quantity // Calculate unit price
      }));

      // D. Insert Order Items
      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems);

      if (itemsError) {
        console.error('Order Items Insert Error:', itemsError);
        throw itemsError;
      }

      console.log('Order items saved successfully.');
    }

    // Return success response
    console.log('✅ Webhook processed successfully. Event type:', event.type);
    return new Response(JSON.stringify({ 
      received: true,
      event_type: event.type 
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (err) {
    console.error(`❌ Webhook Error: ${err.message}`);
    console.error('Stack:', err.stack);
    // Return 200 to Stripe so it doesn't retry, but log the error
    return new Response(JSON.stringify({ 
      error: err.message,
      received: true 
    }), { 
      status: 200,
      headers: corsHeaders 
    });
  }
});