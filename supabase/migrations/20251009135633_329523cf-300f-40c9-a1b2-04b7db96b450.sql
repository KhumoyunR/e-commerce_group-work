-- Insert default categories
INSERT INTO public.categories (name, slug, description) VALUES
  ('Electronics', 'electronics', 'Electronic devices and gadgets'),
  ('Fashion', 'fashion', 'Clothing, shoes, and accessories'),
  ('Home & Garden', 'home-garden', 'Furniture and home decor'),
  ('Sports & Outdoors', 'sports-outdoors', 'Sports equipment and outdoor gear'),
  ('Art & Collectibles', 'art-collectibles', 'Artwork and collectible items'),
  ('Books & Media', 'books-media', 'Books, movies, music, and games'),
  ('Automotive', 'automotive', 'Cars, motorcycles, and parts'),
  ('Toys & Games', 'toys-games', 'Toys, games, and hobbies')
ON CONFLICT (slug) DO NOTHING;