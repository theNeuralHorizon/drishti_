# Drishti AI

Drishti AI is an advanced, AI-powered situational awareness platform designed for real-time event safety and security management. It leverages Gemini models to provide intelligent insights from multimodal data, helping command centers monitor, predict, and respond to incidents effectively.

## Key Features

- **Situational Overview Dashboard**: A central hub displaying a live event map with real-time crowd density, incident locations, and AI-powered predictive analysis for potential bottlenecks.
- **AI-Powered Summaries**: Generate concise, actionable briefings from natural language queries to quickly understand security situations.
- **Automated Resource Dispatch**: Automatically identifies incidents, locates the nearest response units, and suggests optimal dispatch routes.
- **Multimodal Anomaly Detection**: Continuously scans live video feeds to detect anomalies such as smoke, fire, or panicked crowd surges.
- **AI Lost & Found**: Utilizes photo matching to scan live video feeds and locate missing persons within a large event.
- **Video Threat Assessment**: Upload video footage to have an AI agent analyze and predict potential threat levels.

## Tech Stack

- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, ShadCN UI
- **Generative AI**: Google's Gemini models via Genkit
- **Mapping**: Google Maps Platform

## Getting Started

The application is organized into modules accessible via the sidebar navigation. The main dashboard provides a high-level overview, and each feature is available as a separate page. The core AI logic is located in the `src/ai/flows` directory.
