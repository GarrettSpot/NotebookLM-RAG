# NotebookLM RAG

A full production-style Retrieval-Augmented Generation application built with Next.js, Supabase, LangChain, Google Gemini, and TailwindCSS.

## Architecture Overview

- **Frontend:** Next.js 16, TypeScript, TailwindCSS, shadcn-inspired UI components
- **Backend:** Next.js API routes with Supabase service role access
- **Database:** Supabase PostgreSQL with `pgvector`
- **Storage:** Supabase Storage bucket for uploaded documents
- **AI:** Google Gemini 3.31B for generation and Gemini embeddings for vector search
- **Document pipeline:** PDF/TXT ingestion → text extraction → chunking → embedding → vector storage → retrieval → grounded response generation

## Setup

1. Copy env variables:

```bash
cp .env.example .env.local
```

2. Set these values in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GOOGLE_API_KEY=
```

3. Install dependencies:

```bash
pnpm install
```

4. Create the Supabase storage bucket:

```bash
pnpm exec tsx scripts/create-supabase-storage.ts
```

5. Apply the SQL migration using Supabase CLI or your database tool.

## Supabase Setup

- Enable the `vector` extension in PostgreSQL.
- Create the `documents` and `document_chunks` tables.
- Create a `documents` storage bucket.
- Use the provided SQL migration in `sql/001_init.sql`.

## Local Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment Guide

- Deploy the `client` folder as a Next.js app on Vercel.
- Configure the same environment variables in production.
- Ensure Supabase has `pgvector` enabled and the storage bucket exists.

## RAG Pipeline

1. Upload PDF or TXT document.
2. Extract raw text using `pdf-parse` for PDFs.
3. Split text into overlapping chunks using recursive character splitting.
4. Generate Gemini embeddings for each chunk.
5. Store document metadata and chunk embeddings in Supabase.
6. Run cosine similarity search with a Supabase RPC function.
7. Generate grounded answers from retrieved context.

## Features

- PDF upload
- TXT upload
- Document parsing
- Intelligent chunking
- Embedding generation
- Vector similarity search
- Grounded AI responses
- Source citations
- Chat interface
- Document list and deletion
- Streaming responses via SSE

## Validation

- Input validation with Zod
- Error responses for failed uploads and queries
- Fallback response for unsupported claims

## Notes

- The app expects `gemma-3.31b` and `gemini-embed-001` model access through the OpenAI-compatible client.
- If your model naming differs, update `lib/ai/generate.ts` and `lib/embeddings/embeddings.ts`.
