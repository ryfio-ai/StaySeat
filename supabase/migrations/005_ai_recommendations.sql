-- Function to match properties using pgvector
CREATE OR REPLACE FUNCTION match_properties (
  query_embedding vector(1536),
  match_threshold float,
  match_count int
)
RETURNS TABLE (
  id uuid,
  title text,
  address text,
  area text,
  property_type property_type_enum,
  monthly_rent_from integer,
  photos text[],
  similarity float
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    properties.id,
    properties.title,
    properties.address,
    properties.area,
    properties.property_type,
    properties.monthly_rent_from,
    properties.photos,
    1 - (properties.embedding <=> query_embedding) AS similarity
  FROM properties
  WHERE properties.embedding IS NOT NULL
  AND 1 - (properties.embedding <=> query_embedding) > match_threshold
  ORDER BY properties.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;
