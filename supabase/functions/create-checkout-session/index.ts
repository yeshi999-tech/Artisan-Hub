import { serve } from "https://deno.land/std@0.224.0/http/server.ts"
import Stripe from "https://esm.sh/stripe@17.0.0?target=deno"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Stripe with your secret key
    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') || '', {
      apiVersion: '2024-11-20.acacia', // Specify API version
      httpClient: Stripe.createFetchHttpClient(),
    });

    // Parse the request body
    const { items, user_id } = await req.json()

    // Validate required fields
    if (!items || !items.length) {
      throw new Error('No items provided')
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: items.map((item: any) => ({
        price_data: {
          currency: 'usd',
          product_data: { 
            name: item.title, 
            images: item.image_url ? [item.image_url] : [],
            metadata: { product_id: item.id }  
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      mode: 'payment',
      metadata: { user_id: user_id },
      success_url: `${req.headers.get('origin') || 'http://localhost:3000'}/checkout-success`,
      cancel_url: `${req.headers.get('origin') || 'http://localhost:3000'}/marketplace`,
    })

    // Return the session URL
    return new Response(
      JSON.stringify({ url: session.url }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  } catch (error) {
    console.error('Error creating checkout session:', error)
    
    return new Response(
      JSON.stringify({ error: error.message }), 
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})