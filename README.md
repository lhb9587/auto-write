# AI Trademark Invalidation & Opposition Intelligent Workbench

This is a specialized AI legal workbench designed to assist lawyers with trademark invalidation, opposition, and review cases. It features a "process-visible" AI workflow, allowing lawyers to control the retrieval, analysis, and document generation process.

## Project Status

- **Project Type**: React + TypeScript Modern Web Application
- **Entry Point**: `src/main.tsx`
- **Build System**: Vite 7.0.0
- **Styling System**: Tailwind CSS 3.4.17 + tailwindcss-animate
- **State Management**: Zustand

## Key Features Implemented

1.  **3-Column Fixed Layout**:
    -   **Left**: Case & History Management (Sidebar) with Edit/Delete capabilities.
    -   **Middle**: Main Work Area (Task-driven) with streaming search visualization.
    -   **Right**: AI Execution Log & Data Sources (Detailed Research Logs).

2.  **Workflow Management**:
    -   **Case Creation**: "Word-style" document selection modal.
    -   **Initialization**: Basic fact input (Opponent/Respondent info).
    -   **Search Configuration**: Automated task recommendation.
    -   **Execution**: Real-time timeline view with streaming text and integrated results.
    -   **Document Generation**: Auto-generated A4-style legal document preview inserted at the end of the workflow.

3.  **Visual Design**:
    -   **Style**: "Legal Blue" Professional Theme (Blue-700 primary).
    -   **Interaction**: Streaming text effects, blur reveals, smooth transitions.
    -   **Search UI**: Compact 3-line streaming view with blur effect, auto-hiding upon completion.

4.  **Editable Document Interface**:
    -   **Inline Editing**: The generated document allows direct text editing within the A4 layout.
    -   **Auto-Resize**: Text areas automatically adjust height to fit content.
    -   **Structure**: Maintains strict legal document formatting (Claims, Facts, Reasons) while being fully editable.

## Architecture

### Directory Structure

```
src/
├── components/
│   ├── ui/                 # Reusable UI components (Button, Card, Input)
│   ├── BasicInfoCard.tsx   # Fact input form
│   ├── DocumentPreview.tsx # Editable A4 Legal Document Preview
│   ├── MainWorkArea.tsx    # Central workflow container
│   ├── NewCaseModal.tsx    # Case creation modal (Word-style)
│   ├── RightPanel.tsx      # Detailed AI research logs
│   ├── Sidebar.tsx         # Navigation with Edit/Delete
│   └── Timeline.tsx        # Search task execution with streaming effects
├── layouts/
│   └── MainLayout.tsx      # (Integrated into App.tsx)
├── store/
│   └── useCaseStore.ts     # Global state (Zustand) with log streaming
├── App.tsx                 # Main application shell
└── main.tsx                # Entry point
```

## Usage Guide

1.  **Create Case**: Click "New Case", select document type (Invalid/Objection/Review).
2.  **Input Facts**: Fill in the Opponent and Respondent details.
3.  **Start Search**: Click "Start Execution". Watch the streaming text (3-line view) as AI "searches".
4.  **View Results**: Results appear inside the task cards. Click to expand the blurred preview.
5.  **Generate Document**: Once all tasks complete, the A4 document preview automatically appears at the bottom.
6.  **Edit & Download**: Click anywhere in the document text to edit the content directly, then click "Download Word" to export.
