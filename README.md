# Hostinger RAG Chatbot — Node.js 22

A production-oriented RAG web application using:

- Anthropic Claude for answer generation
- Voyage AI for embeddings
- Pinecone Serverless for vector search
- Express 5 backend
- Vanilla HTML/CSS/JS frontend
- PDF, DOCX, TXT, MD and HTML ingestion
- Admin-protected document upload
- Source citations in answers
- No API keys exposed to the browser

## Architecture

Browser → Express API → Voyage embedding → Pinecone retrieval → Claude → Browser

Documents:
Upload → text extraction → chunking → Voyage embeddings → Pinecone upsert

## 1. Create the Pinecone index

The application can create the index automatically on first use.

Recommended default:

- Index: `rag-chatbot`
- Metric: cosine
- Dimension: 1024
- Cloud: AWS
- Region: `us-east-1`

This matches `voyage-4-lite`.

If you change `VOYAGE_MODEL`, make sure `VOYAGE_DIMENSION` matches the embedding model/index.

## 2. Configure environment variables

Copy `.env.example` to `.env` locally, or enter the same values in Hostinger's Environment Variables section.

Never put real API keys into GitHub.

## 3. Run locally

```bash
npm install
npm start
```

Open:

http://localhost:3000

Health:

http://localhost:3000/api/health

## 4. Upload knowledge

Open the **Admin / Knowledge** section in the web UI.

Enter your `ADMIN_KEY` and upload PDF, DOCX, TXT, MD or HTML files.

## 5. Deploy to Hostinger

Use Hostinger Node.js Web App hosting.

Recommended settings:

- Framework: Other or Express.js
- Node.js: 22.x
- Build command: `npm install`
- Start command: `npm start`
- Entry file: `server.js`
- Output directory: leave blank
- Add all variables from `.env.example`

You can deploy from GitHub or upload the project ZIP.

## Security notes

- API keys are server-side only.
- Upload endpoint requires `ADMIN_KEY`.
- File uploads are limited to 10 MB.
- Helmet security headers are enabled.
- Only supported document extensions are accepted.
- Chat input is length-limited.
- The model is explicitly instructed to answer only from retrieved knowledge when the question is knowledge-specific.
- Do not use this application for medical, legal, financial or other high-stakes advice without professional review and an appropriate safety layer.

## Important production improvement

For a larger multi-tenant SaaS, add authentication, per-user namespaces, persistent document registry, deletion/re-indexing, rate limiting, usage tracking, audit logs and a database.


## GitHub deployment

This project is designed to be stored in a GitHub repository and deployed as a Node.js Web App.

1. Create a GitHub repository (private is recommended).
2. Upload all project files, including the `public/` directory.
3. Do NOT upload `.env` or real API keys.
4. In Hostinger: Websites → Add Website → Node.js Web App → Import Git Repository.
5. Authorize GitHub and select this repository.
6. Select Node.js 22.x.
7. Use `npm install` as the build command and `npm start` as the start command.
8. Use `server.js` as the entry file if Hostinger asks for it.
9. Add the environment variables from `.env.example` in Hostinger.
10. Deploy.

Hostinger supports GitHub deployment and automatic redeployment when the connected repository changes.
