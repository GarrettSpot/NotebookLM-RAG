create extension if not exists vector;

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  filename text not null,
  storage_path text not null,
  uploaded_at timestamptz not null default now(),
  metadata jsonb
);

create table if not exists document_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references documents(id) on delete cascade,
  content text not null,
  embedding vector(1536) not null,
  chunk_index int not null,
  metadata jsonb
);

create index if not exists idx_document_chunks_document_id on document_chunks(document_id);
create index if not exists idx_document_chunks_embedding on document_chunks using ivfflat (embedding vector_cosine_ops) with (lists = 100);

create function match_document_chunks(
  query_embedding vector(1536),
  top_k int,
  target_document_id uuid default null
) returns table (
  id uuid,
  document_id uuid,
  content text,
  metadata jsonb,
  chunk_index int,
  similarity double precision
) as $$
  select
    id,
    document_id,
    content,
    metadata,
    chunk_index,
    1 - (embedding <#> query_embedding) as similarity
  from document_chunks
  where target_document_id is null or document_id = target_document_id
  order by embedding <#> query_embedding
  limit top_k;
$$ language sql stable;
