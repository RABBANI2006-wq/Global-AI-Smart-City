# Global AI Smart City Platform

React (Vite) dashboard with serverless API functions for Vercel. City data is **simulated**.

## Run locally (Node 20+)
    npm install
    npm run dev

## Deploy
Push these files and folders to the repository root, then import the repo in Vercel (Framework: Vite, Root Directory: ./).

## Optional environment variables
- MONGODB_URI: saves incidents to MongoDB (e.g. Atlas) while the dashboard is open
- ANTHROPIC_API_KEY: free-form chatbot answers; without it the chatbot uses built-in rules
