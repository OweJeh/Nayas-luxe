// Seed script for services table using Supabase REST API
// WARNING: This will insert rows into the Supabase project configured in the repo.

const SUPABASE_URL = 'https://ropgykphpknfymxvzgxd.supabase.co';

// For safety, require a service role key passed via environment variable.
// Usage (PowerShell):
// $env:SERVICE_ROLE_KEY = '<service_role_key>'; node scripts/seedServices.mjs; Remove-Item Env:SERVICE_ROLE_KEY
const SUPABASE_KEY = process.env.SERVICE_ROLE_KEY || null;

const services = [
  // Makeup Artistry
  { name: 'Bridal Makeup', description: 'Full-day bridal makeup package', category: 'makeup_artistry', price_min: 500, price_max: 1500, duration_minutes: 180, image_url: null, discount_percentage: 0, promotion_tag: 'BRIDE', is_featured: true, is_active: true },
  { name: 'Glam Night Look', description: 'Evening glam for special nights', category: 'makeup_artistry', price_min: 150, price_max: 350, duration_minutes: 90, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },

  // Lash Extensions
  { name: 'Classic Lash Extensions', description: 'Natural-looking lash extensions', category: 'lash_extensions', price_min: 120, price_max: 200, duration_minutes: 90, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },
  { name: 'Volume Lash Extensions', description: 'Full-volume lash set', category: 'lash_extensions', price_min: 220, price_max: 400, duration_minutes: 120, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: true, is_active: true },

  // Nail Artistry
  { name: 'Signature Manicure', description: 'Includes shaping, polish, and finish', category: 'nail_artistry', price_min: 80, price_max: 120, duration_minutes: 60, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },
  { name: 'Deluxe Nail Art', description: 'Custom nail art with embellishments', category: 'nail_artistry', price_min: 150, price_max: 300, duration_minutes: 90, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: true, is_active: true },

  // Hair Styling
  { name: 'Blowout & Style', description: 'Professional blowout with styling', category: 'hair_styling', price_min: 120, price_max: 220, duration_minutes: 60, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },
  { name: 'Bridal Hair', description: 'Complete bridal hair styling package', category: 'hair_styling', price_min: 400, price_max: 1000, duration_minutes: 180, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: true, is_active: true },

  // Skin Care & Spa
  { name: 'Deep Cleansing Facial', description: 'Revitalizing deep-clean facial treatment', category: 'skin_care_spa', price_min: 200, price_max: 350, duration_minutes: 60, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },
  { name: 'Hydrating Facial', description: 'Intense hydration facial for radiant skin', category: 'skin_care_spa', price_min: 250, price_max: 400, duration_minutes: 75, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: true, is_active: true },

  // Wellness & Spa
  { name: 'Aromatherapy Massage', description: 'Relaxing full-body aromatherapy massage', category: 'wellness_spa', price_min: 300, price_max: 600, duration_minutes: 60, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: false, is_active: true },
  { name: 'Detox Body Wrap', description: 'Detoxifying body wrap treatment', category: 'wellness_spa', price_min: 350, price_max: 700, duration_minutes: 90, image_url: null, discount_percentage: 0, promotion_tag: null, is_featured: true, is_active: true },
];

async function seed() {
  if (!SUPABASE_KEY) {
    console.error('ERROR: SERVICE_ROLE_KEY environment variable is required to run this seed script.');
    console.error('Set it in your shell and re-run. Example (PowerShell):');
    console.error("$env:SERVICE_ROLE_KEY = '<service_role_key>'; node scripts/seedServices.mjs; Remove-Item Env:SERVICE_ROLE_KEY");
    process.exit(1);
  }
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/services`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation'
      },
      body: JSON.stringify(services),
    });

    const text = await res.text();
    let data;
    try { data = JSON.parse(text); } catch (e) { data = text; }

    if (!res.ok) {
      console.error('Failed to seed services:', res.status, data);
      process.exit(1);
    }

    console.log('Seeded services successfully. Inserted rows:');
    console.log(JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error running seed:', err);
    process.exit(1);
  }
}

seed();
