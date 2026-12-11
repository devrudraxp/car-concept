-- Migration 002: Indexes, partial unique constraints, and updated_at triggers

CREATE INDEX IF NOT EXISTS idx_cars_brand_id ON cars(brand_id);
CREATE INDEX IF NOT EXISTS idx_cars_category_id ON cars(category_id);
CREATE INDEX IF NOT EXISTS idx_cars_price ON cars(price);
CREATE INDEX IF NOT EXISTS idx_cars_fuel ON cars(fuel);
CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status);
CREATE INDEX IF NOT EXISTS idx_cars_featured ON cars(featured);
CREATE INDEX IF NOT EXISTS idx_cars_popularity ON cars(popularity DESC);

CREATE UNIQUE INDEX IF NOT EXISTS uq_wishlists_user_car ON wishlists(user_id, car_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_wishlists_session_car ON wishlists(session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_comparisons_user_car ON comparisons(user_id, car_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_comparisons_session_car ON comparisons(session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_recently_viewed_user_car ON recently_viewed(user_id, car_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_recently_viewed_session_car ON recently_viewed(session_id, car_id) WHERE session_id IS NOT NULL AND user_id IS NULL;
CREATE INDEX IF NOT EXISTS idx_recently_viewed_at ON recently_viewed(viewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);
CREATE INDEX IF NOT EXISTS idx_service_enquiries_status ON service_enquiries(status);

DO $$
DECLARE
  t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'users', 'brands', 'categories', 'cars', 'wishlists', 'comparisons',
    'enquiries', 'testimonials', 'contact_messages', 'newsletter_subscribers',
    'recently_viewed', 'service_enquiries'
  ]
  LOOP
    EXECUTE format('DROP TRIGGER IF EXISTS trg_%I_updated_at ON %I', t, t);
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
  END LOOP;
END $$;
