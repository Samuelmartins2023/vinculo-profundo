/**
 * Script to set up Stripe products and prices
 * Run with: npm run stripe:setup
 */

import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-10-29.clover',
});

async function setupStripe() {
  console.log('🔧 Setting up Stripe products and prices...\n');

  try {
    // Create Professional Plan Product
    console.log('Creating Professional plan product...');
    const professionalProduct = await stripe.products.create({
      name: 'Professional Plan',
      description: 'Unlimited daily reflections and advanced features',
      metadata: {
        tier: 'professional',
      },
    });
    console.log(`✓ Professional product created: ${professionalProduct.id}\n`);

    // Create Professional Plan Price (€4.99/month)
    console.log('Creating Professional plan price...');
    const professionalPrice = await stripe.prices.create({
      product: professionalProduct.id,
      unit_amount: 499, // €4.99 in cents
      currency: 'eur',
      recurring: {
        interval: 'month',
      },
      metadata: {
        tier: 'professional',
      },
    });
    console.log(`✓ Professional price created: ${professionalPrice.id}\n`);

    // Create Expert Plan Product
    console.log('Creating Expert plan product...');
    const expertProduct = await stripe.products.create({
      name: 'Expert Plan',
      description: 'Everything in Professional plus AI insights and coaching',
      metadata: {
        tier: 'expert',
      },
    });
    console.log(`✓ Expert product created: ${expertProduct.id}\n`);

    // Create Expert Plan Price (€9.99/month)
    console.log('Creating Expert plan price...');
    const expertPrice = await stripe.prices.create({
      product: expertProduct.id,
      unit_amount: 999, // €9.99 in cents
      currency: 'eur',
      recurring: {
        interval: 'month',
      },
      metadata: {
        tier: 'expert',
      },
    });
    console.log(`✓ Expert price created: ${expertPrice.id}\n`);

    // Print summary
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ Stripe setup completed successfully!\n');
    console.log('Add these values to your .env.local file:\n');
    console.log(`NEXT_PUBLIC_STRIPE_PROFESSIONAL_PRICE_ID=${professionalPrice.id}`);
    console.log(`NEXT_PUBLIC_STRIPE_EXPERT_PRICE_ID=${expertPrice.id}`);
    console.log(`STRIPE_PROFESSIONAL_PRODUCT_ID=${professionalProduct.id}`);
    console.log(`STRIPE_EXPERT_PRODUCT_ID=${expertProduct.id}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    console.log('📝 Products Summary:');
    console.log(`Professional: €4.99/month - ${professionalProduct.id}`);
    console.log(`Expert: €9.99/month - ${expertProduct.id}\n`);

    console.log('🎯 Next Steps:');
    console.log('1. Copy the environment variables above to .env.local');
    console.log('2. Set up Stripe webhooks: npm run stripe:webhook');
    console.log('3. Test checkout flow with test card: 4242 4242 4242 4242\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error setting up Stripe:', error);
    if (error instanceof Stripe.errors.StripeError) {
      console.error(`Stripe error: ${error.message}`);
    }
    process.exit(1);
  }
}

// Validate environment variables
if (!process.env.STRIPE_SECRET_KEY) {
  console.error('❌ STRIPE_SECRET_KEY is not set in environment variables');
  console.error('Please add it to your .env.local file');
  process.exit(1);
}

// Run setup
setupStripe();
